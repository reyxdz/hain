# Release to production

```
branch → pull request → main (= staging) → production
```

A release ships **everything on `main`**, never one pull request alone. Only reyxdz can release ([ADR 0008](../decisions/0008-only-reyxdz-merges-and-releases.md)).

> Hain isn't online yet, so releasing only moves the branch. See [Deployments](../reference/deployments.md).

## Before

1. **See what will ship:** <https://github.com/reyxdz/hain/compare/production...main>
2. **Check it on staging.** What is wrong there will be wrong in production.
3. **CI is green** on the top commit of <https://github.com/reyxdz/hain/commits/main>.
4. **Read the Rollout section** of each pull request being released. Set new environment variables in production first. Run new migrations as described in [Change the database](./change-the-database.md).

## Release

```sh
git fetch origin
git push origin origin/main:production
```

"Bypassed rule violations" is expected: only reyxdz may update `production`, and GitHub says so each time.

| If it says                      | Then                                                                    |
| ------------------------------- | ----------------------------------------------------------------------- |
| `Required status check "check"` | CI hasn't passed on that commit yet. Wait, then push again              |
| `non-fast-forward`              | `production` has a commit `main` doesn't. **Never force it.** See below |
| `Everything up-to-date`         | There is nothing to release                                             |

## After

1. The [release guard](https://github.com/reyxdz/hain/actions/workflows/release-guard.yml) is green.
2. The new production deployment is ready.
3. Place a test order on the live site, from scanning to the kitchen.

## Undo a release

Promote the previous deployment in the host's dashboard. Then fix the problem with a pull request and release again, because the next release still ships whatever is on `main`.

**A database change can't be undone this way.** That is why every migration must work with the code before it as well as after it. Fix a bad one with a new one.

## If the release guard fails

The released commit isn't on `main`, so it was never audited.

1. Promote the previous deployment.
2. Merge that commit's branch into `main` with a **merge commit**, not squash. For that one merge, reyxdz has to allow merge commits in the `main` rules. If it shouldn't ship, revert it on `main` afterwards.
3. Release from `main` again.

## Never

- Open a pull request into `production`. GitHub would create a commit that exists only there.
- Use `--force`, commit to `production`, or push anything but `origin/main` to it.
