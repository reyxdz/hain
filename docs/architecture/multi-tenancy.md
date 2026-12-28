# Multi-tenancy

Every restaurant shares one database. This doc explains how their data stays separate.

## The rule

Every table that holds restaurant data has a required `restaurant_id`. The database refuses rows that belong to someone else, even if our code has a bug.

## Staff

- A `memberships` row links a login to one restaurant with one role: `owner`, `cashier` or `kitchen`.
- Nobody can sign up by themselves. Owners add, reset and remove cashier and kitchen logins through `/api/v1/staff`, which checks that the sender owns that restaurant. Owner logins are set up by us.
- Row Level Security is on for every table. Staff can only reach rows where they have a membership.
- Staff screens talk to the database directly with the staff member's own login, so these rules always apply.
- Live order updates follow the same security rules.
- Menu photos, cover photos and logos are public. Only the owner can add or delete them, inside their restaurant's own folder.

| Can do                                | Owner | Cashier | Kitchen |
| ------------------------------------- | ----- | ------- | ------- |
| Edit menu, tables, branding and staff | Yes   | No      | No      |
| Mark as paid, cancel, apply discounts | Yes   | Yes     | No      |
| Mark as ready, served or picked up    | Yes   | Yes     | Yes     |
| Mark an item as sold out              | Yes   | Yes     | Yes     |

## Guests

Guests have no login, so they never talk to the database directly. They go through our API.

- A restaurant without a logo isn't open yet. Its pages can't be found, and the database refuses its orders.
- The table code in the QR link is long and random. The server uses it to find the table **and** the restaurant. It never accepts a `restaurant_id` from the phone.
- An owner can replace a table's code at any time, which disables the old one.
- The order status link also has a long random code, so nobody can view other orders by guessing order 043.
- A table can have at most 10 unpaid orders in 15 minutes, which limits pranks.

## The dangerous part

The guest API uses a Supabase key that **skips** Row Level Security. So:

- The key is only used inside `server/`, and never sent to a browser.
- Every query made with it filters by the restaurant found from the table code, the order code or the owner's login.
- Linked rows are checked by the database: an order for restaurant A cannot include a menu item from restaurant B.

## Tests that must always pass

With two sample restaurants, A and B:

1. Staff of A cannot read, change or delete anything of B, for every table.
2. Staff of A get no live updates from B.
3. A guest at A cannot order an item from B.
4. A cashier cannot edit the menu. A kitchen login cannot mark an order as paid.
5. An owner cannot save an item or a photo in another restaurant.
6. An owner cannot change logins of another restaurant, or any owner's login.
7. Every table with a `restaurant_id` has Row Level Security on. This check covers new tables automatically.
