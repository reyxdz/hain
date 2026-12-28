# 0002. One Next.js app with Supabase

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Guests, cashiers, kitchens and owners need fast screens, live orders, logins and photos, for many restaurants at once. Very few people build and run this. A native app may come later.

## Decision

One Next.js app holds every screen and the API. Supabase holds the database, logins, photos and live updates. The database itself keeps restaurants apart, with Row Level Security.

Price rules and request checks live in `packages/core`, without Next.js or secrets, so a native app can use the same code and the same `/api/v1`.

## What else we considered

- **A separate API server and web app.** Two things to host, deploy and keep in step, with no benefit at this size.
- **Our own login, storage and live updates.** Months of work that isn't about restaurants.

## What it costs

We depend on Supabase for four things at once. The data itself is ordinary Postgres and can be moved. The live updates and logins would have to be rebuilt.
