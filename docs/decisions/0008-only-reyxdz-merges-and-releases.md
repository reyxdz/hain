# 0008. Only reyxdz merges and releases

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Every change is audited before it merges. That is slow when a pull request arrives without a description, tests or a reason. It also means nothing if someone can go around it, and GitHub has no way to stop a pull request from being opened unfinished. What can be enforced is the merge.

## Decision

**Rules on `main`**, in two sets, because GitHub lets people skip a whole set or none of it:

| Rules                                                                                                                                                               | Who can skip them                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| A pull request is required, comments are resolved, `check` and `pr-audit` pass on an up-to-date branch, squash is the only way to merge, no force-push, no deletion | Nobody                                 |
| Only reyxdz updates the branch, and the code owner approves                                                                                                         | Repository admin, which is only reyxdz |

So reyxdz's own pull requests skip the approval they can't give themselves, but never the checks.

**Rules on `production`**: no force-push, no deletion and `check` must have passed, for everyone. Only the repository admin can update it. GitHub can't require that the commit is on `main`, so the **release guard** checks it after each push and fails loudly.

**`pr-audit`** fails a pull request with an unfinished description, or a diff that a ticked box can't vouch for. Every rule has a written way out, such as `No tests: <why>`, because without one people add an empty test.

## What else we considered

- **One set of rules that the admin can skip.** The checks matter most for the person in a hurry.
- **Approval by a bot.** The audit is reyxdz's judgment.

## What it costs

Nothing ships while reyxdz is away. Making someone else an admin gives them the same powers, so give others **Write** access instead. A complete description can still be wrong, and only the audit catches that.
