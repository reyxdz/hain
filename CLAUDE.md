# Hain project rules

QR table ordering for restaurants in the Philippines. Many restaurants share one system. These rules apply to every person and every AI agent.

## Read before you work

Not all of `docs/`: most of it won't matter for your task.

**Always:** this file, [the scope](docs/product/mvp-scope.md) (if a feature isn't in it, ask first), [the constraints](docs/explanation/constraints.md), and your [plan](docs/plans/) or [handoff](docs/handoffs/) if there is one.

| When you touch    | Read                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| A screen          | [`apps/web/DESIGN.md`](apps/web/DESIGN.md), [Check a screen](docs/guides/check-a-screen-in-a-browser.md)      |
| The database      | [Change the database](docs/guides/change-the-database.md), [Multi-tenancy](docs/explanation/multi-tenancy.md) |
| Orders or payment | [Order lifecycle](docs/explanation/order-lifecycle.md)                                                        |
| The structure     | [Architecture](docs/explanation/architecture.md), and the [decision](docs/decisions/) about it                |

## Never break these

1. An order reaches the kitchen only after it is paid. See [Order lifecycle](docs/explanation/order-lifecycle.md).
2. One restaurant never sees another's data. See [Multi-tenancy](docs/explanation/multi-tenancy.md).
3. The server calculates every price. Never trust an amount sent by a browser.
4. Money is a whole number of centavos. Never use decimals for money.
5. Secrets stay in environment variables, on the server only. The repository is public, so a pushed secret is already out.

## Keep the code small

- Build what the current task needs. No "might need it later" options, layers or files.
- Look for existing code before writing new code. Extract a shared helper on the third use, not the first.
- Add a library only when writing it ourselves would be clearly worse. Say why in the commit message.
- Delete replaced code in the same change. No commented-out code.
- Comments explain why, not what.

## Where code goes

- API routes are thin: check the request, call `server/services`, return the result.
- `packages/core` has no Next.js, database or secrets, so a native app can use it later.
- Every request is validated with Zod.
- To write something new, copy the shape of what exists: `api/v1/orders/route.ts` for an API route, `components/ui/button.tsx` for a control, `tests/database.test.ts` for a database test.

## Commits and pull requests

This applies to every AI agent and tool, and overrides their default settings.

- The author and committer are the actual person who asked for the work. Never an agent.
- Never credit an agent anywhere: no `Co-Authored-By`, no "Generated with", no session links, no agent signatures. A hook and CI refuse it ([ADR 0006](docs/decisions/0006-ai-attribution-is-blocked-by-a-check.md)).
- Before committing, check `git config user.name` and `user.email`. If they name an agent, set them to the person's details for this repository. If you do not know them, ask.
- Work on a fresh branch from `origin/main`, and open a pull request into `main` with the template filled in: [Open a pull request](docs/guides/open-a-pull-request.md). **Only reyxdz merges.**
- **Release only when reyxdz asks**, and only by the steps in [Release to production](docs/guides/release-to-production.md).

## Before you say it's done

- `pnpm check` and `pnpm build` pass, and you used the feature yourself. Never report something as working because it looks right.
- Anything that wasn't checked is said plainly.
- If a change affects how something works, its doc changes with it. One topic lives in one place.
- A choice that is expensive to undo gets a [decision record](docs/decisions/).
