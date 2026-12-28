# Open a pull request

Nothing reaches `main` without an audit, and `main` is staging ([ADR 0007](../decisions/0007-main-is-staging-production-is-a-branch.md)). A pull request brings its own proof, so the audit is quick.

## What enforces it

| Gate              | When                                | What it blocks                                                            |
| ----------------- | ----------------------------------- | ------------------------------------------------------------------------- |
| `pre-commit` hook | Every commit                        | The commit, if it includes a `.env` file                                  |
| `commit-msg` hook | Every commit                        | The commit, if it credits an AI tool                                      |
| `pre-push` hook   | Every push                          | The push, if `pnpm check` fails. Skippable: it is only early warning      |
| `check` (CI)      | Every push                          | The merge, if any check, the build or the bundle size fails               |
| `pr-audit`        | A pull request is opened or changed | The merge, if the description is incomplete or the diff breaks a rule     |
| `main` rules      | Always                              | Merging without reyxdz, merging past a red check, and anything but squash |

## Steps

1. Start a fresh branch: `git switch -c <name> origin/main`. Never reuse a merged branch or branch from another open one. Merging is squash-only, so old commits would come back as conflicts.
2. Have a written scope with acceptance criteria: a [plan](../plans/) for several steps, or an issue for something small.
3. Build **one** feature. No side fixes and no reformatting.
4. Run `pnpm check` and `pnpm build`, then use the feature yourself from start to finish.
5. Save the description in `pr.md` (Git ignores it) and run `pnpm check:pr --body-file pr.md`.
6. Open the pull request and paste the description.

`pr-audit` always runs `main`'s copy of its script, so a pull request can't change how it is checked.

## What `pr-audit` checks

**The description:** every section is filled in, a plan or issue is linked, no box is left open under Rollout or Checklist, and no ticked box says it wasn't done. A changed screen also needs its states checked and a screenshot.

**The diff:**

| If it changes…                        | …it must also change            | Unless the description says |
| ------------------------------------- | ------------------------------- | --------------------------- |
| App code or the database              | A test                          | `No tests: <why>`           |
| An API route                          | `docs/reference/api.md`         | `No API docs: <why>`        |
| A migration                           | `db.types.ts`                   | `No types: <why>`           |
| An **existing** migration             | Nothing: add a new one instead  | `Migration edited: <why>`   |
| `.env.example`                        | `docs/reference/environment.md` | `No env docs: <why>`        |
| `pnpm-lock.yaml`                      | A `package.json`                | `Lockfile only: <why>`      |
| Tooling **and** the app               | Nothing: split them             | `Tooling change: <why>`     |
| `apps/web/bundle-budget.json`, upward |                                 | `Budget raised: <why>`      |
| A `.env` or scratch file              | Nothing: remove it              | No exception                |

Tooling is `.claude/`, `.githooks/`, `.github/`, `scripts/`, `CLAUDE.md`, `AGENTS.md` and the root `package.json`.

## What the audit looks at

- **Correct:** does it meet every acceptance criterion?
- **Safe:** can one restaurant reach another's data? Can an unpaid order reach the kitchen? Does the server trust anything it shouldn't?
- **Safe on live data:** does the running code still work while the migration runs?
- **Tested:** do the tests cover the risky part, not only the easy one?
- **Usable:** empty, error, long text, small phone, tablet, dark kitchen screen, keyboard
- **Small:** is there anything the description doesn't explain, or that nobody needs yet?

## After merging

Staging updates by itself. Check the change there, then [release](./release-to-production.md) when reyxdz asks.
