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
| Styling                                | Tailwind CSS. Sheets and animations use built-in browser features |
| Validation                             | Zod                                                               |
| Database, logins, photos, live updates | Supabase                                                          |
| QR codes                               | uqr, which has no dependencies                                    |
| Hosting                                | Vercel                                                            |
| Formatting and linting                 | Biome                                                             |
| Tests                                  | Node's built-in test runner, with PGlite as an in-memory database |
| Unused-code check                      | Knip                                                              |

## Addresses

| Address                   | Who uses it                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `/r/<slug>/t/<code>`      | Guests. This is what the table's QR code opens                                                                                        |
| `/r/<slug>/orders/<code>` | The guest who placed that order                                                                                                       |
| `/r/<slug>`               | The installed app's home. It asks the guest to scan their table                                                                       |
| `/staff`                  | Staff sign in, then go to `/staff/cashier` or `/staff/kitchen`. Owners also have `/staff/menu`, `/staff/tables` and `/staff/settings` |

Each restaurant is its own installable app, with its own name, colors and icon.
We use paths instead of `cafename.<our-domain>` because they work without a domain or DNS setup.

A table's QR code holds the web address it was made on. **Print codes for a real restaurant only after the final domain is live**, because changing it later means printing them all again.

## Folders

Create a folder only when it has something in it.

```text
apps/web/src/
  app/r/[slug]/         guest screens
  app/staff/            cashier, kitchen and owner screens
  app/api/v1/           API for guests and staff logins, also usable by a native app later
  features/             UI grouped by feature
  components/           shared pieces; basic controls are in components/ui
  server/               the real work: reading menus, placing orders, payments
packages/core/src/      request validation, price calculation, money format and themes
supabase/               database, order status and security rules, sample data
tests/                  database tests
scripts/                checks and tools for this repository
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

## Browser protection

`next.config.ts` sends security headers with every page. The most important one stops other sites from showing our screens inside theirs, which could trick staff into tapping a button.

## If the connection drops

Staff screens show clearly that they are offline, and reload all open orders when they reconnect. They also check for orders every few seconds in case a live update is missed. A guest's order page keeps showing the order number, and updates once the phone is back online. Ordering does not work offline, so each restaurant needs mobile data as a backup.
