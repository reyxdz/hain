<!--
Every PR into main is audited before it is merged. This template is what the
audit reads first. What each section is for, and what the audit checks:
https://github.com/reyxdz/hain/blob/main/docs/guides/open-a-pull-request.md

The `pr-audit` check fails this pull request until every section is filled in,
and merging is blocked until it passes. Check before opening, with this
description saved to a file:  pnpm check:pr --body-file pr.md

States checked and Screenshots are required when the UI changes. No AI
attribution anywhere: not in commits, not in this description.
-->

## What and why

<!-- One paragraph. On the line below, link the plan (docs/plans/NNNN) or issue.
Write "Closes #N" for each issue this finishes, or "Part of #N" for one step of
a larger one. For example:
  Plan / issue: docs/plans/0002-real-payments.md · Closes #22 -->

Plan / issue:

## Acceptance criteria

<!-- Copied from the plan or issue. Each one checkable by someone else. -->

- [ ]

## What changed

<!-- Write "none" for a layer this PR does not touch. -->

- **Database:** <!-- tables, columns, rules, the migration file -->
- **API:** <!-- method, path, who may call it, request and response -->
- **UI:** <!-- screens -->
- **Config:** <!-- new environment variables: name only, never a value -->

## How to verify

<!-- Exact steps on a fresh local setup: which login, which table, which URL. -->

1.

## States checked

- [ ] Empty, loading and error states
- [ ] Very long text, missing photos and sold-out items
- [ ] Guest, cashier, kitchen and owner, where the screen differs
- [ ] Both sample restaurants' themes, and the dark kitchen screen
- [ ] Phone (320px and 412px), tablet and laptop
- [ ] Keyboard, and reduced motion

## Screenshots

<!-- The main states, at phone width. scripts/screenshot.mjs takes them: see
docs/guides/check-a-screen-in-a-browser.md. -->

## Rollout

- [ ] No migration, or the migration is safe on live data (it only adds; nothing the running code still reads is renamed or dropped; new required columns have a default or are filled in)
- [ ] No new environment variable, or it is in `.env.example` and `environment.md`, and listed above for staging and production
- [ ] No one-off script, or it is named above with when to run it

## Exceptions

<!-- Only if a rule in the PR audit genuinely does not apply. One line each, with
a real reason, which the audit judges:

No tests: <why>
No API docs: <why>
No types: <why>
No env docs: <why>
Migration edited: <why>
Lockfile only: <why>
Tooling change: <why it belongs in this pull request>
Budget raised: <why the first page load must grow>

Delete this section if there are none. -->

## Known gaps and risks

<!-- What is deliberately not done, and anything you are unsure about. -->

## Checklist

- [ ] One feature; no unrelated refactors or reformatting
- [ ] `pnpm check` and `pnpm build` pass locally
- [ ] New behaviour has tests, including the unhappy paths; a bug fix has a test that fails without it
- [ ] No secrets, scratch files, or lockfile changes unless dependencies changed
- [ ] Docs updated where the change makes them wrong
- [ ] I read my own diff end to end and ran the feature locally
