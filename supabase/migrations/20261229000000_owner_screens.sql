-- What owners need to edit their menu and tables. These functions run with the owner's own
-- permissions, so Row Level Security still decides what they can touch.

-- A removed table keeps its old orders, and its name can be used again.
alter table dining_tables drop constraint dining_tables_restaurant_id_label_key;
create unique index dining_tables_label_key on dining_tables (restaurant_id, label) where is_active;

-- Saves an item with its choices, all or nothing. Existing rows keep their IDs, so guests who are
-- already choosing can still order.
create function save_menu_item(p_item jsonb) returns void
language plpgsql set search_path = '' as $$
declare
  v_id uuid := p_item ->> 'id';
  v_restaurant_id uuid := p_item ->> 'restaurantId';
  v_category_id uuid := p_item ->> 'categoryId';
begin
  insert into public.menu_items as i
    (id, restaurant_id, category_id, name, description, price_centavos, photo_url, position)
  values (v_id, v_restaurant_id, v_category_id, p_item ->> 'name', p_item ->> 'description',
          (p_item ->> 'priceCentavos')::int, p_item ->> 'photoUrl',
          (select coalesce(max(position), 0) + 1 from public.menu_items where category_id = v_category_id))
  on conflict (id) do update set
    name = excluded.name, description = excluded.description, price_centavos = excluded.price_centavos,
    photo_url = excluded.photo_url, category_id = excluded.category_id,
    -- An item moved to another category goes to its end.
    position = case when i.category_id = excluded.category_id then i.position else excluded.position end;

  delete from public.option_groups where menu_item_id = v_id
    and id not in (select (g ->> 'id')::uuid from jsonb_array_elements(p_item -> 'optionGroups') g);
  insert into public.option_groups (id, restaurant_id, menu_item_id, name, min_choices, max_choices, position)
  select (g ->> 'id')::uuid, v_restaurant_id, v_id, g ->> 'name', (g ->> 'minChoices')::int,
         (g ->> 'maxChoices')::int, n
  from jsonb_array_elements(p_item -> 'optionGroups') with ordinality as groups (g, n)
  on conflict (id) do update set
    name = excluded.name, min_choices = excluded.min_choices, max_choices = excluded.max_choices,
    position = excluded.position;

  delete from public.options
  where option_group_id in (select id from public.option_groups where menu_item_id = v_id)
    and id not in (select (o ->> 'id')::uuid from jsonb_array_elements(p_item -> 'optionGroups') g,
                   jsonb_array_elements(g -> 'options') o);
  insert into public.options (id, restaurant_id, option_group_id, name, price_centavos, position)
  select (o ->> 'id')::uuid, v_restaurant_id, (g ->> 'id')::uuid, o ->> 'name',
         (o ->> 'priceCentavos')::int, n
  from jsonb_array_elements(p_item -> 'optionGroups') g,
       jsonb_array_elements(g -> 'options') with ordinality as options (o, n)
  on conflict (id) do update set
    name = excluded.name, price_centavos = excluded.price_centavos, position = excluded.position;
end $$;

-- Puts categories, or the items in one category, in the order given.
create function order_menu(p_ids uuid[]) returns void
language sql set search_path = '' as $$
  update public.menu_categories set position = array_position(p_ids, id) where id = any (p_ids);
  update public.menu_items set position = array_position(p_ids, id) where id = any (p_ids);
$$;

revoke execute on function save_menu_item, order_menu from public, anon;
grant execute on function save_menu_item, order_menu to authenticated;

-- Photos. Anyone can view them. Owners add and delete files in their restaurant's own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-photos', 'menu-photos', true, 2097152, array['image/jpeg']);

create policy owner_photos on storage.objects for all to authenticated
  using (bucket_id = 'menu-photos' and exists (
    select from public.memberships
    where user_id = (select auth.uid()) and role = 'owner'
      and restaurant_id::text = (storage.foldername(name))[1]
  ));
