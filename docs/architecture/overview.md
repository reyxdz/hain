# Architecture

One Next.js app serves every screen and the API. Supabase holds the data.

```mermaid
flowchart LR
  G[Guest phone] --> W[Next.js app + API]
  S[Cashier, kitchen, owner] --> W
  W --> D[(Supabase Postgres)]
  D -- live orders --> S
  W -- start payment --> P[Payment provider]
  P -- payment confirmed --> W
```

## Stack

| Need                                   | Choice                                                            |
| -------------------------------------- | ----------------------------------------------------------------- |
| Screens and API                        | Next.js, TypeScript                                               |
| Styling                                | Tailwind CSS, shadcn/ui                                           |
| Validation                             | Zod                                                               |
| Database, logins, photos, live updates | Supabase                                                          |
| Hosting                                | Vercel                                                            |
| Formatting and linting                 | Biome                                                             |
| Tests                                  | Node's built-in test runner, with PGlite as an in-memory database |
| Unused-code check                      | Knip                                                              |

## Addresses

| Address                 | Who uses it                                                                   |
| ----------------------- | ----------------------------------------------------------------------------- |
| `cafename.<our-domain>` | Guests. Each restaurant is its own installable app with its own name and icon |
| `app.<our-domain>`      | Cashier, kitchen and owner                                                    |

## Folders

Create a folder only when it has something in it.

```text
apps/web/src/
  app/store/[slug]/     guest screens
  app/staff/            cashier, kitchen and owner screens
  app/api/v1/           API, also usable by a native app later
  features/             UI grouped by feature
  components/ui/        shared buttons, dialogs and inputs
  server/services/      the real work: place order, mark as paid
  server/payments/      one file per payment provider
packages/core/src/      request validation and price calculation
supabase/               database, order status and security rules, sample data
tests/                  database and full order-flow tests
```

## Payments

- Money goes directly to each restaurant's own account. We never hold it.
- The provider's message to our server (webhook) is the only proof of payment. A screenshot or a "success" page is not.
- Each webhook's signature is checked, and receiving the same one twice changes nothing.
- Development uses a simulated provider with the same interface as a real one.
- Refunds in version 1 are made by the owner in the provider's own dashboard.

**Provider is undecided: PayMongo or Xendit.** Both list QR Ph, GCash and Maya, and both describe accounts for sub-merchants. Compare these directly with their sales teams:

- **Minimum fee per payment.** Xendit's QR Ph fee was listed with a ₱15 minimum. On a ₱150 order that is 10%.
- How quickly a small restaurant can be approved, and which documents it needs.
- Whether sub-merchant accounts need an enterprise plan or a monthly fee.

## If the connection drops

Staff screens show clearly that they are offline, and reload all open orders when they reconnect. They also check for orders every few seconds in case a live update is missed. Ordering does not work offline, so each restaurant needs mobile data as a backup.
