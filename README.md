# Hain

Guests scan the QR code on their table, order from their phone and pay. The kitchen only sees orders that are paid.
Sold to restaurants in the Philippines as a monthly subscription.

**Status:** guests can scan, order, pay (simulated) and follow their order. Cashiers and kitchens can run a full service. Owners can edit their menu, tables, QR codes, branding, settings and staff logins. Real payments and going online are next.

## Work on it

You need Node.js 22.18 or newer, and pnpm.

```sh
pnpm install
pnpm check   # formatting, types, tests and unused code
```

The tests run the real database rules in memory, so no database setup is needed.

To run the app you also need Docker, for a local copy of Supabase:

```sh
pnpm supabase start                              # prints the keys for the next step
cp apps/web/.env.example apps/web/.env.local     # then fill in the two keys
pnpm dev
```

Two sample restaurants are included. To open one as a guest at table 7, get the table's code:

```sh
docker exec supabase_db_hain psql -U postgres -c "select r.slug, t.code from dining_tables t join restaurants r on r.id = t.restaurant_id where t.label = '7'"
```

Then open `http://localhost:3000/r/<slug>/t/<code>`. For staff, open `http://localhost:3000/staff` and use a login from `supabase/seed-staff.sql`. After changing the database, run `pnpm supabase db reset` and `pnpm db:types`.

## Docs

- [Version 1 scope](docs/product/mvp-scope.md): what we are building, and what we are not
- [Architecture](docs/architecture/overview.md): the parts, the stack and the folders
- [Order lifecycle](docs/architecture/order-lifecycle.md): every order status and what changes it
- [Multi-tenancy](docs/architecture/multi-tenancy.md): how each restaurant's data stays separate
- [CLAUDE.md](CLAUDE.md): coding and design rules, for people and AI assistants
