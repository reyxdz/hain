# Hain

Guests scan the QR code on their table, order from their phone and pay. The kitchen only sees orders that are paid.
Sold to restaurants in the Philippines as a monthly subscription.

**Status:** the order rules and database are built and tested. There are no screens yet.

## Work on it

You need Node.js 22.18 or newer, and pnpm.

```sh
pnpm install
pnpm check   # formatting, types, tests and unused code
```

The tests run the real database rules in memory, so no database setup is needed.

## Docs

- [Version 1 scope](docs/product/mvp-scope.md): what we are building, and what we are not
- [Architecture](docs/architecture/overview.md): the parts, the stack and the folders
- [Order lifecycle](docs/architecture/order-lifecycle.md): every order status and what changes it
- [Multi-tenancy](docs/architecture/multi-tenancy.md): how each restaurant's data stays separate
- [CLAUDE.md](CLAUDE.md): coding and design rules, for people and AI assistants
