# Change the database

The tables, security rules and order functions are SQL files in `supabase/migrations/`. They run in order, once each.

1. Create a file: `pnpm supabase migration new <what_it_does>`
2. Write the SQL. For a new table:
   - give it a required `restaurant_id`, and Row Level Security with its own policies
   - point to other tables with **both** `restaurant_id` and the id, so a row can never belong to two restaurants
   - store money as whole centavos
   - give people only the columns they may change. See the grants in the first migration
3. Apply it to your own database: `pnpm db:reset`
4. Update the types: `pnpm db:types`
5. Add a test in `tests/database.test.ts`, including what must be refused. New tables with a `restaurant_id` are checked for security automatically.

## Once Hain is online

- **Never edit a migration that is on `main`.** Online databases already ran it and won't run it again. Add a new one. Until the first online database exists, `Migration edited: <why>` is acceptable.
- **Add before you remove.** Don't rename or drop anything the running code still reads. Stop using it in one release, and drop it in the next.
- A new required column needs a default, or a step that fills it in.
- `seed.sql` and `seed-staff.sql` are for local development only. Never load them into an online database.
