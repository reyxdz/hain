# Deployments

**Hain isn't online yet.** The branches and checks are ready. The hosts still have to be set up.

|          | Staging                            | Production                               |
| -------- | ---------------------------------- | ---------------------------------------- |
| Branch   | `main`                             | `production`                             |
| Updates  | On every merge                     | Only when reyxdz releases                |
| App      | A Vercel project, not set up yet   | A Vercel project, not set up yet         |
| Database | A Supabase project, not set up yet | Its own Supabase project, not set up yet |

The two share nothing: not the database, the photos or the keys. See [ADR 0007](../decisions/0007-main-is-staging-production-is-a-branch.md).

**No secret is ever written here**, only the names in [Environment variables](./environment.md).

A table's QR code holds the web address it was made on. Print codes for a real restaurant only after production has its final domain.
