# 0006. AI attribution is blocked by a check, not a rule

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Commits belong to the person who asked for the work. `CLAUDE.md` says so, but a rule only binds the tools that read it. In our other project, Bilikha, trailers naming a tool reached GitHub anyway. GitHub kept showing that tool as a contributor, even after the commits were removed.

## Decision

`scripts/check-commit-msg.mjs` refuses a commit whose message, author or committer names an AI tool. It runs in two places:

- the `commit-msg` hook, before the commit exists, which is the only moment when fixing it is free
- CI, on every push, because a tool working from its own copy never installed the hook

## What else we considered

- **Only the rule in `CLAUDE.md`.** Already failed once.
- **Removing the line automatically.** That hides that a tool keeps adding it.
- **Refusing anything that looks automated.** That would reject real people who hide their email. A list of names never does.

## What it costs

The list of names needs a new entry when a new tool appears. `--no-verify` skips the hook, but not CI.
