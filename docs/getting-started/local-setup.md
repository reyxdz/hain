# Local setup

If a step here fails, fix this page in the same pull request.

## You need

| Tool           | Version                      | Check           |
| -------------- | ---------------------------- | --------------- |
| Node.js        | 22.18 or newer (CI uses 24)  | `node -v`       |
| pnpm           | 10                           | `pnpm -v`       |
| Docker Desktop | any current one, and running | `docker info`   |
| Git            | any current one              | `git --version` |

## Steps

1. Install everything, create `apps/web/.env.local` and turn on the Git hooks:

   ```sh
   pnpm run setup
   ```

   Type `run`. Plain `pnpm setup` is a different command, built into pnpm.

2. Start the database. The first time downloads it, which takes a while:

   ```sh
   pnpm db:up
   ```

   Copy the publishable and secret keys it prints into `apps/web/.env.local`.

3. Start the app:

   ```sh
   pnpm dev
   ```

## Try it

**As staff:** open `http://localhost:3000/staff`. The logins are in [`supabase/seed-staff.sql`](../../supabase/seed-staff.sql).

**As a guest:** sign in as an owner, open **Tables** and scan a code. Or print the links for table 7:

```sh
docker exec supabase_db_hain psql -U postgres -Atc "select 'http://localhost:3000/r/' || r.slug || '/t/' || t.code from dining_tables t join restaurants r on r.id = t.restaurant_id where t.label = '7'"
```

There are two sample restaurants. `pnpm db:reset` puts them back the way they were.

## Check your work

`pnpm check` runs everything except the build. The database tests run the real rules in memory, so they work without Docker.
