import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, test } from "node:test";
import { PGlite, type Transaction } from "@electric-sql/pglite";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const migrations = readdirSync(new URL("supabase/migrations/", root)).sort();

const A = "a0000000-0000-4000-8000-000000000000";
const B = "b0000000-0000-4000-8000-000000000000";
const LATTE_A = "a2000000-0000-4000-8000-000000000001";
const INASAL_B = "b2000000-0000-4000-8000-000000000001";
const staff = {
  ownerA: "00000000-0000-4000-8000-0000000000a1",
  cashierA: "00000000-0000-4000-8000-0000000000a2",
  kitchenA: "00000000-0000-4000-8000-0000000000a3",
  ownerB: "00000000-0000-4000-8000-0000000000b1",
};
type Who = keyof typeof staff | "guest" | "server";

let db: PGlite;

beforeEach(async () => {
  db = new PGlite();
  await db.exec(read("tests/supabase-shim.sql"));
  for (const file of migrations) await db.exec(read(`supabase/migrations/${file}`));
  await db.exec(read("supabase/seed.sql"));
  await db.exec(`
    insert into auth.users select unnest(array['${Object.values(staff).join("','")}']::uuid[]);
    insert into memberships values
      ('${staff.ownerA}', '${A}', 'owner'), ('${staff.cashierA}', '${A}', 'cashier'),
      ('${staff.kitchenA}', '${A}', 'kitchen'), ('${staff.ownerB}', '${B}', 'owner');`);
});

afterEach(() => db.close());

/** Runs a query the way Supabase would for this person. */
function as<T>(who: Who, sql: string, params: unknown[] = []) {
  const role = { guest: "anon", server: "service_role" }[who as string] ?? "authenticated";
  const sub = who === "guest" || who === "server" ? undefined : staff[who];
  return db.transaction(async (tx: Transaction) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ role, sub }),
    ]);
    await tx.exec(`set local role ${role}`);
    return tx.query<T>(sql, params);
  });
}

type Order = {
  id: string;
  number: number;
  status: string;
  payment_method: string;
  refund_needed: boolean;
  total_centavos: number;
  discount_centavos: number;
};

async function placeOrder(restaurant = A, menuItemId = LATTE_A, key: string = crypto.randomUUID()) {
  const line = {
    menuItemId,
    name: "Item",
    options: [],
    note: "",
    quantity: 1,
    unitPriceCentavos: 112000,
  };
  const { rows } = await as<Order>(
    "server",
    `select * from place_order($1, (select id from dining_tables where restaurant_id = $1 and label = '7'),
      $2, 'online', false, 112000, $3)`,
    [restaurant, key, JSON.stringify([line])],
  );
  return rows[0] as Order;
}

async function setStatus(who: Who, order: Order, status: string) {
  const { rows } = await as<Order>(who, "select * from set_order_status($1, $2)", [
    order.id,
    status,
  ]);
  return rows[0] as Order;
}

async function restaurantTables() {
  const { rows } = await db.query<{ name: string; secured: boolean; key: string }>(`
    select c.relname as name, c.relrowsecurity as secured,
      case when c.relname = 'restaurants' then 'id' else 'restaurant_id' end as key
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'`);
  return rows;
}

test("every table is secured and holds rows for one restaurant only", async () => {
  await placeOrder(A);
  await placeOrder(B, INASAL_B);
  const tables = await restaurantTables();
  assert.ok(tables.length >= 10);
  for (const { name, secured, key } of tables) {
    assert.ok(secured, `${name} has no Row Level Security`);
    const { rows } = await as<{ id: string }>(
      "ownerA",
      `select distinct ${key} as id from ${name}`,
    );
    assert.deepEqual(rows, [{ id: A }], `${name} shows the wrong rows`);
    await assert.rejects(as("guest", `select from ${name}`), /permission denied/, name);
  }
});

test("staff cannot change another restaurant", async () => {
  const orderB = await placeOrder(B, INASAL_B);
  const editable = [
    "restaurants",
    "dining_tables",
    "menu_categories",
    "menu_items",
    "option_groups",
    "options",
  ];
  for (const name of editable) {
    const [key, column] = name === "restaurants" ? ["id", "name"] : ["restaurant_id", "id"];
    const result = await as(
      "ownerA",
      `update ${name} set ${column} = ${column} where ${key} = $1`,
      [B],
    );
    assert.equal(result.affectedRows, 0, name);
  }
  for (const name of editable.slice(1)) {
    const result = await as("ownerA", `delete from ${name} where restaurant_id = $1`, [B]);
    assert.equal(result.affectedRows, 0, name);
  }
  await assert.rejects(
    as("ownerA", "insert into dining_tables (restaurant_id, label) values ($1, '99')", [B]),
    /row-level security/,
  );
  await assert.rejects(setStatus("ownerA", orderB, "in_kitchen"), /not allowed/);
  await assert.rejects(as("ownerA", "select set_sold_out($1, true)", [INASAL_B]), /not allowed/);
});

test("an order cannot contain another restaurant's item", async () => {
  await assert.rejects(placeOrder(A, INASAL_B), /foreign key/);
});

test("roles limit what staff can do", async () => {
  const order = await placeOrder();
  await assert.rejects(setStatus("kitchenA", order, "in_kitchen"), /not allowed/);
  await assert.rejects(setStatus("guest", order, "in_kitchen"), /permission denied/);
  for (const who of ["ownerA", "cashierA"] as const) {
    await assert.rejects(as(who, "update orders set status = 'in_kitchen'"), /permission denied/);
    await assert.rejects(as(who, "update restaurants set slug = 'x'"), /permission denied/);
    await assert.rejects(
      as(who, "select place_order(null, null, null, 'cash', false, 0, '[]')"),
      /permission denied/,
    );
  }
  const edit = "update menu_items set price_centavos = 1";
  assert.equal((await as("cashierA", edit)).affectedRows, 0);
  assert.equal((await as("ownerA", edit)).affectedRows, 4);
  await as("kitchenA", "select set_sold_out($1, true)", [LATTE_A]);
  const { rows } = await as("kitchenA", "select is_sold_out from menu_items where id = $1", [
    LATTE_A,
  ]);
  assert.deepEqual(rows, [{ is_sold_out: true }]);
});

test("numbers count up per restaurant, and a repeated checkout is one order", async () => {
  const key = crypto.randomUUID();
  const first = await placeOrder(A, LATTE_A, key);
  assert.equal((await placeOrder(A, LATTE_A, key)).id, first.id);
  assert.equal(first.number, 1);
  assert.equal((await placeOrder(A)).number, 2);
  assert.equal((await placeOrder(B, INASAL_B)).number, 1);
});

test("a table cannot pile up unpaid orders", async () => {
  for (let i = 0; i < 10; i++) await placeOrder();
  await assert.rejects(placeOrder(), /too many unpaid orders/);
  await placeOrder(B, INASAL_B);
});

test("an order moves from payment to done, once per step", async () => {
  const order = await placeOrder();
  await assert.rejects(setStatus("cashierA", order, "ready"), /cannot go from/);
  assert.equal((await setStatus("cashierA", order, "in_kitchen")).payment_method, "cash");
  await setStatus("cashierA", order, "in_kitchen");
  await setStatus("kitchenA", order, "ready");
  await setStatus("kitchenA", order, "in_kitchen");
  await setStatus("kitchenA", order, "ready");
  await setStatus("kitchenA", order, "done");
  await setStatus("kitchenA", order, "done");
  await assert.rejects(setStatus("ownerA", order, "cancelled"), /cannot go from/);
  const { rows } = await as("ownerA", "select status, changed_by from order_events order by id");
  assert.deepEqual(rows, [
    { status: "awaiting_payment", changed_by: null },
    { status: "in_kitchen", changed_by: staff.cashierA },
    { status: "ready", changed_by: staff.kitchenA },
    { status: "in_kitchen", changed_by: staff.kitchenA },
    { status: "ready", changed_by: staff.kitchenA },
    { status: "done", changed_by: staff.kitchenA },
  ]);
});

test("only cancelling a paid order needs a refund", async () => {
  const unpaid = await placeOrder();
  assert.equal((await setStatus("cashierA", unpaid, "cancelled")).refund_needed, false);
  const paid = await placeOrder();
  assert.equal((await setStatus("server", paid, "in_kitchen")).payment_method, "online");
  await assert.rejects(setStatus("kitchenA", paid, "cancelled"), /not allowed/);
  // A guest taking back their order loses the race against the cashier.
  await assert.rejects(setStatus("server", paid, "cancelled"), /cannot go from/);
  assert.equal((await setStatus("cashierA", paid, "cancelled")).refund_needed, true);
  await assert.rejects(as("ownerB", "select confirm_refund($1)", [paid.id]), /not allowed/);
  await as("cashierA", "select confirm_refund($1)", [paid.id]);
  assert.equal((await setStatus("server", paid, "cancelled")).refund_needed, false);
});

test("the discount takes off VAT, then 20%, only from that person's items", async () => {
  async function discount(who: Who, order: Order, quantity: number) {
    const { rows } = await db.query<{ id: string }>(
      "select id from order_items where order_id = $1",
      [order.id],
    );
    await as(who, "select apply_discount($1, $2)", [order.id, { [rows[0]?.id ?? ""]: quantity }]);
    const result = await db.query<Order>("select * from orders where id = $1", [order.id]);
    return [result.rows[0]?.total_centavos, result.rows[0]?.discount_centavos];
  }
  const vat = await placeOrder();
  assert.deepEqual(await discount("cashierA", vat, 1), [80000, 32000]);
  assert.deepEqual(await discount("cashierA", vat, 1), [80000, 32000]);
  assert.deepEqual(await discount("cashierA", vat, 0), [112000, 0]);
  await assert.rejects(discount("cashierA", vat, 2), /check constraint/);
  await assert.rejects(discount("kitchenA", vat, 1), /not allowed/);
  await assert.rejects(discount("ownerB", vat, 1), /not allowed/);
  await setStatus("cashierA", vat, "in_kitchen");
  await assert.rejects(discount("cashierA", vat, 1), /already paid/);

  const nonVat = await placeOrder(B, INASAL_B);
  assert.deepEqual(await discount("ownerB", nonVat, 1), [89600, 22400]);
});

test("unpaid orders are cancelled after 15 minutes", async () => {
  const [old, fresh, paid] = [await placeOrder(), await placeOrder(), await placeOrder()];
  await setStatus("server", paid, "in_kitchen");
  await db.query("update orders set created_at = now() - interval '16 minutes' where id <> $1", [
    fresh.id,
  ]);
  await db.query("select cancel_unpaid_orders()");
  const { rows } = await db.query("select id, status from orders order by number");
  assert.deepEqual(rows, [
    { id: old.id, status: "cancelled" },
    { id: fresh.id, status: "awaiting_payment" },
    { id: paid.id, status: "in_kitchen" },
  ]);
});

test("only the owner can save an item, and kept choices keep their IDs", async () => {
  const size = {
    id: "a3000000-0000-4000-8000-000000000001",
    name: "Cup",
    minChoices: 1,
    maxChoices: 1,
  };
  const { rows: before } = await db.query<{ id: string }>(
    "select id from options where name = 'Large'",
  );
  const large = { id: before[0]?.id, name: "Big", priceCentavos: 3500 };
  const small = { id: crypto.randomUUID(), name: "Small", priceCentavos: 0 };
  const item = {
    id: LATTE_A,
    restaurantId: A,
    categoryId: "a1000000-0000-4000-8000-000000000002",
    name: "Latte",
    description: "",
    priceCentavos: 17000,
    photoUrl: null,
    optionGroups: [{ ...size, options: [small, large] }],
  };
  const save = (who: Who, changes = {}) =>
    as(who, "select save_menu_item($1)", [JSON.stringify({ ...item, ...changes })]);

  await assert.rejects(save("guest"), /permission denied/);
  for (const who of ["cashierA", "kitchenA", "ownerB"] as const) {
    await assert.rejects(save(who), /row-level security/, who);
  }
  await assert.rejects(save("ownerB", { restaurantId: B }), /row-level security|foreign key/);
  await assert.rejects(save("ownerA", { priceCentavos: -1 }), /check constraint/);

  await save("ownerA");
  const { rows } = await as(
    "ownerA",
    `select i.name, i.price_centavos, i.position, g.name as "group", o.id, o.name as option, o.price_centavos as extra
     from menu_items i join option_groups g on g.menu_item_id = i.id join options o on o.option_group_id = g.id
     where i.id = $1 order by o.position`,
    [LATTE_A],
  );
  const saved = { name: "Latte", price_centavos: 17000, position: 3, group: "Cup" };
  assert.deepEqual(rows, [
    { ...saved, id: small.id, option: "Small", extra: 0 },
    { ...saved, id: large.id, option: "Big", extra: 3500 },
  ]);
});

test("only the owner can change the menu's order", async () => {
  const names = async () =>
    (
      await db.query(
        "select name from menu_categories where restaurant_id = $1 order by position",
        [A],
      )
    ).rows;
  const reversed = "{a1000000-0000-4000-8000-000000000002,a1000000-0000-4000-8000-000000000001}";
  for (const who of ["cashierA", "ownerB"] as const) {
    await as(who, "select order_menu($1)", [reversed]);
    assert.deepEqual(await names(), [{ name: "Coffee" }, { name: "All-day breakfast" }]);
  }
  await as("ownerA", "select order_menu($1)", [reversed]);
  assert.deepEqual(await names(), [{ name: "All-day breakfast" }, { name: "Coffee" }]);
});

test("a removed table keeps its orders and frees its name", async () => {
  await placeOrder();
  await as("ownerA", "update dining_tables set is_active = false where label = '7'");
  await assert.rejects(placeOrder(), /null value|not active/);
  await as("ownerA", "insert into dining_tables (restaurant_id, label) values ($1, '7')", [A]);
  await assert.rejects(
    as("ownerA", "insert into dining_tables (restaurant_id, label) values ($1, '7')", [A]),
    /unique constraint/,
  );
});

test("owners can only add photos to their own restaurant", async () => {
  const upload = (who: Who, folder: string) =>
    as(who, "insert into storage.objects (bucket_id, name) values ('photos', $1)", [
      `${folder}/photo.jpg`,
    ]);
  await upload("ownerA", A);
  await assert.rejects(upload("ownerA", B), /row-level security/);
  await assert.rejects(upload("cashierA", A), /row-level security/);
  await assert.rejects(upload("guest", A), /permission denied/);
});

test("a restaurant without a logo takes no orders", async () => {
  await db.query("update restaurants set logo_path = null where id = $1", [A]);
  await assert.rejects(placeOrder(), /not open/);
});

test("a logo can only be a file in the restaurant's own folder", async () => {
  const setLogo = (path: string) =>
    as("ownerA", "update restaurants set logo_path = $1 where id = $2", [path, A]);
  const file = `${crypto.randomUUID()}.png`;
  await setLogo(`${A}/${file}`);
  for (const path of [`${B}/${file}`, "http://localhost/x.png", `${A}/../${B}/${file}`]) {
    await assert.rejects(setLogo(path), /check constraint/, path);
  }
});

test("only the owner can see staff emails, and nobody can add logins directly", async () => {
  const list = async (who: Who) =>
    (await as<{ role: string }>(who, "select * from list_staff($1)", [A])).rows.map((r) => r.role);
  assert.deepEqual(await list("ownerA"), ["owner", "cashier", "kitchen"]);
  assert.deepEqual(await list("cashierA"), []);
  assert.deepEqual(await list("ownerB"), []);
  await assert.rejects(list("guest"), /permission denied/);
  await assert.rejects(as("ownerA", "update memberships set role = 'owner'"), /permission denied/);
});
