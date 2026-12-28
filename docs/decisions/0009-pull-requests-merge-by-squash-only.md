# 0009. Pull requests merge by squash only

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

A branch collects review fixes and merges of `main`. That history says how the pull request was reviewed, not what changed.

## Decision

Each pull request becomes one commit on `main`, with the pull request's title. The branch is deleted after merging.

So start every branch fresh from `main`. A squashed branch's own commits never reach `main`, and reusing it brings them back as conflicts.

## What else we considered

- **Merge commits.** `main` fills up with fix-up commits.
- **Rebase.** It keeps the fix-ups too, and changes every commit's ID.

## What it costs

The single commits are only on the pull request. Trim GitHub's prefilled message when merging, and keep AI names out of it: CI checks `main` too.
