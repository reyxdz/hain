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
};

async function placeOrder(restaurant = A, menuItemId = LATTE_A, key: string = crypto.randomUUID()) {
  const line = {
    menuItemId,
    name: "Item",
    options: [],
    note: "",
    quantity: 1,
    unitPriceCentavos: 100,
  };
  const { rows } = await as<Order>(
    "server",
    `select * from place_order($1, (select id from dining_tables where restaurant_id = $1 and label = '7'),
      $2, 'online', false, 100, $3)`,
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
  await assert.rejects(setStatus("kitchenA", order, "ready"), /cannot go from/);
  assert.equal((await setStatus("cashierA", order, "in_kitchen")).payment_method, "cash");
  await setStatus("cashierA", order, "in_kitchen");
  await setStatus("kitchenA", order, "ready");
  await setStatus("kitchenA", order, "done");
  await assert.rejects(setStatus("ownerA", order, "cancelled"), /cannot go from/);
  const { rows } = await as("ownerA", "select status, changed_by from order_events order by id");
  assert.deepEqual(rows, [
    { status: "awaiting_payment", changed_by: null },
    { status: "in_kitchen", changed_by: staff.cashierA },
    { status: "ready", changed_by: staff.kitchenA },
    { status: "done", changed_by: staff.kitchenA },
  ]);
});

test("only cancelling a paid order needs a refund", async () => {
  const unpaid = await placeOrder();
  assert.equal((await setStatus("cashierA", unpaid, "cancelled")).refund_needed, false);
  const paid = await placeOrder();
  assert.equal((await setStatus("server", paid, "in_kitchen")).payment_method, "online");
  assert.equal((await setStatus("cashierA", paid, "cancelled")).refund_needed, true);
});
