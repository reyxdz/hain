# Hain

**QR table ordering for restaurants in the Philippines.** Guests scan the code on their table, then order and pay on their own phone. The kitchen gets the order once it's paid. Cash guests pay at the cashier.

Any food business can use it, and many restaurants share one system, each on a monthly subscription. "Hain" is Filipino for serving food at the table.

## Quick start

Needs Node.js 22.18 or newer, pnpm 10 and Docker.

```sh
pnpm run setup   # installs everything, creates .env.local, turns on the Git hooks
pnpm db:up       # local database. Copy the two keys it prints into apps/web/.env.local
pnpm dev         # http://localhost:3000
```

The full steps, and how to open a table or a staff screen: [Local setup](docs/getting-started/local-setup.md)

## Stack

| Part                                   | Choice                                      |
| -------------------------------------- | ------------------------------------------- |
| Screens and API                        | Next.js, React, TypeScript, Tailwind CSS    |
| Database, logins, photos, live updates | Supabase                                    |
| Checks                                 | Biome, TypeScript, Node's test runner, Knip |

## Layout

```text
apps/web/        the app: guest, staff and owner screens, and the API
packages/core/   price rules, request checks and themes, without any framework
supabase/        database, security rules and sample restaurants
tests/           database tests
scripts/         checks and tools for this repository
docs/            start at docs/README.md
```

## Documentation

|                                              |                                            |
| -------------------------------------------- | ------------------------------------------ |
| [Version 1 scope](docs/product/mvp-scope.md) | What we are building, and what we are not  |
| [Guides](docs/guides/)                       | How to do a specific task                  |
| [Reference](docs/reference/)                 | API, commands, environment, deployments    |
| [Explanation](docs/explanation/)             | Architecture, and the limits that shape it |
| [Decisions](docs/decisions/)                 | Why we chose what we chose                 |
| [Plans](docs/plans/)                         | Step-by-step build plans                   |
| [Design rules](apps/web/DESIGN.md)           | Read before changing a screen              |

[CLAUDE.md](CLAUDE.md) has the working rules, for people and AI agents. Changes go through a [pull request](docs/guides/open-a-pull-request.md).

## Current state

Guests can scan, order, pay (simulated) and follow their order. Cashiers and kitchens can run a full service. Owners can set up their restaurant with a logo, theme and cover photo, and edit their menu, tables, QR codes, settings and staff logins.

**Not built yet:** real payments. **Not online yet:** see [Deployments](docs/reference/deployments.md).
