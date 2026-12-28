# 0007. `main` is staging, and production is a branch

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Once restaurants use Hain, a mistake during lunch stops them from selling. Changes need a place to be tried first, with its own data. We use the same setup as Bilikha, so there is one way of working to remember.

## Decision

- `main` goes to staging, on every merge.
- `production` goes to the live site. It only moves forward, to a commit that is already on `main`: `git push origin origin/main:production`.
- Staging and production each have their own Vercel project and Supabase project. They share nothing.

The branches exist now. The hosts are not set up yet.

## What else we considered

- **`main` is production, with a separate staging branch.** Everyday merges would go live again, which is what this prevents.
- **One Supabase project for both.** One wrong migration or key would reach real orders.

## What it costs

Urgent fixes also go through staging first. There are two of everything to set up and keep running.
