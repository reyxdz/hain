-- Restaurants, menus and orders. Every restaurant's rows are kept apart by Row Level Security.
-- Rules explained in docs/architecture/multi-tenancy.md and order-lifecycle.md.

create type staff_role as enum ('owner', 'cashier', 'kitchen');
create type handover as enum ('table', 'number');
create type payment_method as enum ('online', 'cash');
create type order_status as enum ('awaiting_payment', 'in_kitchen', 'ready', 'done', 'cancelled');

-- Tables ---------------------------------------------------------------------------------------
-- References include restaurant_id, so a row can never point at another restaurant's row.

create table restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{0,40}[a-z0-9])?$'),
  name text not null check (name <> ''),
  main_color text not null default '#0F3D2E' check (main_color ~ '^#[0-9A-Fa-f]{6}$'),
  second_color text not null default '#F2B632' check (second_color ~ '^#[0-9A-Fa-f]{6}$'),
  -- Files in the restaurant's own photo folder. Never web addresses, because our server reads them.
  -- Guests can't order until the owner has added a logo.
  logo_path text check (logo_path ~ ('^' || id || '/[0-9a-f-]{36}\.png$')),
  cover_path text check (cover_path ~ ('^' || id || '/[0-9a-f-]{36}\.jpg$')),
  handover handover not null default 'table',
  -- Changes how senior and PWD discounts are calculated, so it has no default.
  is_vat_registered boolean not null,
  is_active boolean not null default true
);

-- Each login belongs to one restaurant, so its owner can safely reset or remove it.
create table memberships (
  user_id uuid primary key references auth.users on delete cascade,
  restaurant_id uuid not null references restaurants on delete cascade,
  role staff_role not null
);
create index on memberships (restaurant_id);

create table dining_tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  label text not null check (label <> ''),
  code uuid not null unique default gen_random_uuid(),
  is_active boolean not null default true,
  unique (restaurant_id, id),
  unique (restaurant_id, label)
);

create table menu_categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  name text not null check (name <> ''),
  position int not null default 0,
  unique (restaurant_id, id)
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  category_id uuid not null,
  name text not null check (name <> ''),
  description text not null default '',
  price_centavos int not null check (price_centavos >= 0),
  photo_url text,
  is_sold_out boolean not null default false,
  position int not null default 0,
  unique (restaurant_id, id),
  foreign key (restaurant_id, category_id) references menu_categories (restaurant_id, id)
);
create index on menu_items (restaurant_id, category_id);

create table option_groups (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  menu_item_id uuid not null,
  name text not null check (name <> ''),
  min_choices int not null default 0 check (min_choices >= 0),
  max_choices int not null default 1 check (max_choices >= greatest(min_choices, 1)),
  position int not null default 0,
  unique (restaurant_id, id),
  foreign key (restaurant_id, menu_item_id) references menu_items (restaurant_id, id) on delete cascade
);
create index on option_groups (restaurant_id, menu_item_id);

create table options (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants on delete cascade,
  option_group_id uuid not null,
  name text not null check (name <> ''),
  price_centavos int not null default 0 check (price_centavos >= 0),
  position int not null default 0,
  foreign key (restaurant_id, option_group_id) references option_groups (restaurant_id, id) on delete cascade
);
create index on options (restaurant_id, option_group_id);

create table orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants,
  table_id uuid not null,
  table_label text not null,
  code uuid not null unique default gen_random_uuid(),
  checkout_key uuid not null,
  business_date date not null,
  number int not null,
  status order_status not null default 'awaiting_payment',
  payment_method payment_method not null,
  wants_discount boolean not null default false,
  -- What the guest pays, after any discount.
  total_centavos int not null check (total_centavos >= 0),
  discount_centavos int not null default 0 check (discount_centavos >= 0),
  refund_needed boolean not null default false,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (restaurant_id, id),
  unique (restaurant_id, checkout_key),
  unique (restaurant_id, business_date, number),
  foreign key (restaurant_id, table_id) references dining_tables (restaurant_id, id)
);
create index on orders (restaurant_id, created_at)
  where status in ('awaiting_payment', 'in_kitchen', 'ready') or refund_needed;

create table order_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null,
  order_id uuid not null,
  menu_item_id uuid,
  name text not null,
  options jsonb not null,
  note text not null,
  quantity int not null check (quantity > 0),
  discounted_quantity int not null default 0 check (discounted_quantity between 0 and quantity),
  unit_price_centavos int not null check (unit_price_centavos >= 0),
  foreign key (restaurant_id, order_id) references orders (restaurant_id, id),
  foreign key (restaurant_id, menu_item_id) references menu_items (restaurant_id, id)
    on delete set null (menu_item_id)
);
create index on order_items (restaurant_id, order_id);

create table order_events (
  id bigint generated always as identity primary key,
  restaurant_id uuid not null,
  order_id uuid not null,
  status order_status not null,
  changed_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  foreign key (restaurant_id, order_id) references orders (restaurant_id, id)
);
create index on order_events (restaurant_id, order_id);

-- Security -------------------------------------------------------------------------------------
-- Guests (anon) get nothing: they only go through our API. Staff get what is listed here.

create schema private;
grant usage on schema private to authenticated;

create function private.has_role(p_restaurant_id uuid, variadic p_roles staff_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.memberships
    where user_id = (select auth.uid()) and restaurant_id = p_restaurant_id and role = any (p_roles)
  );
$$;

revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant update (name, main_color, second_color, logo_path, cover_path, handover, is_vat_registered) on restaurants to authenticated;
grant insert, update, delete on dining_tables, menu_categories, menu_items, option_groups, options to authenticated;

do $$
declare t text;
begin
  foreach t in array array['dining_tables', 'menu_categories', 'menu_items', 'option_groups', 'options',
                           'orders', 'order_items', 'order_events', 'memberships'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy staff_read on %I for select to authenticated
      using (private.has_role(restaurant_id, ''owner'', ''cashier'', ''kitchen''))', t);
  end loop;
  foreach t in array array['dining_tables', 'menu_categories', 'menu_items', 'option_groups', 'options'] loop
    execute format('create policy owner_write on %I for all to authenticated
      using (private.has_role(restaurant_id, ''owner''))
      with check (private.has_role(restaurant_id, ''owner''))', t);
  end loop;
end $$;

alter table restaurants enable row level security;
create policy staff_read on restaurants for select to authenticated
  using (private.has_role(id, 'owner', 'cashier', 'kitchen'));
create policy owner_update on restaurants for update to authenticated
  using (private.has_role(id, 'owner')) with check (private.has_role(id, 'owner'));

alter publication supabase_realtime add table orders;

-- Actions --------------------------------------------------------------------------------------

-- Saves an order that our API has already checked and priced. Repeating a checkout_key returns
-- the first order instead of creating another.
create function place_order(
  p_restaurant_id uuid, p_table_id uuid, p_checkout_key uuid, p_payment_method payment_method,
  p_wants_discount boolean, p_total_centavos int, p_lines jsonb
) returns orders
language plpgsql set search_path = '' as $$
declare
  v_order public.orders;
  -- The business day starts at 4:00 am in Manila.
  v_date date := (now() at time zone 'Asia/Manila' - interval '4 hours')::date;
begin
  -- One order at a time per restaurant, so numbers never repeat.
  perform from public.restaurants where id = p_restaurant_id and is_active and logo_path is not null for no key update;
  if not found then raise exception 'restaurant is not open'; end if;

  select * into v_order from public.orders
  where restaurant_id = p_restaurant_id and checkout_key = p_checkout_key;
  if found then return v_order; end if;

  if (select count(*) from public.orders
      where restaurant_id = p_restaurant_id and table_id = p_table_id and status = 'awaiting_payment'
        and created_at > now() - interval '15 minutes') >= 10 then
    raise exception 'too many unpaid orders' using errcode = 'HN001';
  end if;

  insert into public.orders (restaurant_id, table_id, table_label, checkout_key, business_date, number,
                             payment_method, wants_discount, total_centavos)
  select p_restaurant_id, t.id, t.label, p_checkout_key, v_date,
         (select coalesce(max(o.number), 0) + 1 from public.orders o
          where o.restaurant_id = p_restaurant_id and o.business_date = v_date),
         p_payment_method, p_wants_discount, p_total_centavos
  from public.dining_tables t
  where t.id = p_table_id and t.restaurant_id = p_restaurant_id and t.is_active
  returning * into v_order;
  if not found then raise exception 'table is not active'; end if;

  insert into public.order_items (restaurant_id, order_id, menu_item_id, name, options, note, quantity,
                                  unit_price_centavos)
  select p_restaurant_id, v_order.id, l."menuItemId", l.name, l.options, l.note, l.quantity,
         l."unitPriceCentavos"
  from jsonb_to_recordset(p_lines)
    as l("menuItemId" uuid, name text, options jsonb, note text, quantity int, "unitPriceCentavos" int);

  insert into public.order_events (restaurant_id, order_id, status)
  values (p_restaurant_id, v_order.id, v_order.status);
  return v_order;
end $$;

-- The only way an order's status changes. Repeating the current status does nothing.
create function set_order_status(p_order_id uuid, p_status order_status) returns orders
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_is_server boolean := coalesce(auth.role() = 'service_role', false);
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not (v_is_server
      or private.has_role(v_order.restaurant_id, 'owner', 'cashier')
      or (v_order.status in ('in_kitchen', 'ready', 'done') and p_status <> 'cancelled'
          and private.has_role(v_order.restaurant_id, 'kitchen'))) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if v_order.status = p_status then return v_order; end if;
  if (v_order.status, p_status) not in (
    ('awaiting_payment', 'in_kitchen'), ('awaiting_payment', 'cancelled'),
    ('in_kitchen', 'ready'), ('in_kitchen', 'cancelled'), ('ready', 'done'),
    ('ready', 'in_kitchen') -- Undoes a tap on Ready by mistake.
  -- Only staff can cancel a paid order. The server cancels for guests, who might be a moment too late.
  ) or (v_is_server and v_order.status = 'in_kitchen' and p_status = 'cancelled') then
    raise exception 'an order cannot go from % to %', v_order.status, p_status using errcode = 'HN002';
  end if;

  update public.orders set
    status = p_status,
    refund_needed = (v_order.status = 'in_kitchen' and p_status = 'cancelled'),
    -- Staff only confirm money taken at the cashier. Online payments are confirmed by the server.
    payment_method = case when v_order.status = 'awaiting_payment' and p_status = 'in_kitchen' and not v_is_server
                          then 'cash' else payment_method end,
    paid_at = case when p_status = 'in_kitchen' then coalesce(paid_at, now()) else paid_at end
  where id = p_order_id returning * into v_order;
  insert into public.order_events (restaurant_id, order_id, status, changed_by)
  values (v_order.restaurant_id, v_order.id, p_status, auth.uid());
  return v_order;
end $$;

-- Takes the senior or PWD discount off the items that person will eat, after staff check the ID.
-- VAT comes off first, then 20%. p_quantities maps order item IDs to how many are theirs.
create function apply_discount(p_order_id uuid, p_quantities jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_full int;
  v_discount int;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not private.has_role(v_order.restaurant_id, 'owner', 'cashier') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if v_order.status <> 'awaiting_payment' then raise exception 'the order is already paid or cancelled'; end if;

  update public.order_items set discounted_quantity = coalesce((p_quantities ->> id::text)::int, 0)
  where order_id = p_order_id;
  select sum(unit_price_centavos * discounted_quantity) into v_full
  from public.order_items where order_id = p_order_id;
  select v_full - round(v_full / case when is_vat_registered then 1.12 else 1 end * 0.8) into v_discount
  from public.restaurants where id = v_order.restaurant_id;

  update public.orders set
    total_centavos = total_centavos + discount_centavos - v_discount,
    discount_centavos = v_discount
  where id = p_order_id;
end $$;

create function confirm_refund(p_order_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set refund_needed = false
  where id = p_order_id and private.has_role(restaurant_id, 'owner', 'cashier');
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

create function cancel_unpaid_orders() returns void
language sql set search_path = '' as $$
  with cancelled as (
    update public.orders set status = 'cancelled'
    where status = 'awaiting_payment' and created_at < now() - interval '15 minutes'
    returning restaurant_id, id, status
  )
  insert into public.order_events (restaurant_id, order_id, status) select * from cancelled;
$$;

-- Runs every minute. The in-memory database used by tests has no scheduler.
do $$ begin
  if exists (select from pg_available_extensions where name = 'pg_cron') then
    create extension pg_cron;
    perform cron.schedule('cancel-unpaid-orders', '* * * * *', 'select public.cancel_unpaid_orders()');
  end if;
end $$;

-- Lets kitchen and cashier staff mark an item as sold out without being able to edit the menu.
create function set_sold_out(p_menu_item_id uuid, p_is_sold_out boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.menu_items set is_sold_out = p_is_sold_out
  where id = p_menu_item_id and private.has_role(restaurant_id, 'owner', 'cashier', 'kitchen');
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function set_order_status, apply_discount, confirm_refund, set_sold_out to authenticated;
grant execute on function place_order, set_order_status to service_role;
