# Environment variables

They live in `apps/web/.env.local`, which Git ignores. `pnpm run setup` creates it from `.env.example`. Online, they are typed into the host's dashboard and nowhere else.

| Variable                               | Secret  | What it is                                                                                              |
| -------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | No      | The Supabase project's address                                                                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No      | Used by staff screens. Row Level Security decides what it can reach                                     |
| `SUPABASE_SECRET_KEY`                  | **Yes** | Used only in `server/`. It skips every security rule, so it must never reach a browser                  |
| `PAYMENT_PROVIDER`                     | No      | `simulated` shows a pretend payment page, for development only. Empty means guests can pay only in cash |

Anything starting with `NEXT_PUBLIC_` is visible to everyone who opens the site, and is fixed when the app is built.

A new variable goes in `.env.example` with a safe value, and in this table, in the same pull request.
