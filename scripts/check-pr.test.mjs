import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { auditPullRequest } from "./check-pr.mjs";

const TEMPLATE = readFileSync(
  new URL("../.github/pull_request_template.md", import.meta.url),
  "utf8",
);

const COMPLETE = `
## What and why

Lets an owner pin one item to the top of the menu.

Plan / issue: docs/plans/0040-pinned-items.md

## Acceptance criteria

- [x] An owner can pin one item

## What changed

- **Database:** none
- **API:** none
- **UI:** none
- **Config:** none

## How to verify

1. Sign in as the owner and pin an item.

## Rollout

- [x] No migration

## Known gaps and risks

None.

## Checklist

- [x] Checks pass locally
`;

const STATES = `
## States checked

- [x] Empty, loading and error states
- [ ] Kitchen: n/a, nothing changes there

## Screenshots

![menu](https://example.com/menu.png)
`;

const MIGRATION = "supabase/migrations/20270101000000_pins.sql";
const TYPES = "apps/web/src/server/db.types.ts";
const files = (...paths) => paths.map((path) => ({ status: "M", path }));
const audit = (paths, extra = "", more = {}) =>
  auditPullRequest({ body: COMPLETE + extra, files: files(...paths), ...more });

test("a complete description passes, and the untouched template doesn't", () => {
  assert.deepEqual(audit(["docs/guides/x.md"]), []);
  const problems = auditPullRequest({ body: TEMPLATE, files: [] }).join("\n");
  for (const text of ["What and why", "How to verify", "Plan / issue", "Database", "Rollout"]) {
    assert.match(problems, new RegExp(text));
  }
  assert.ok(auditPullRequest({ body: null, files: [] }).length > 0);
});

test("acceptance criteria must be a list that can be checked", () => {
  const body = COMPLETE.replace("- [x] An owner can pin one item", "It works.");
  assert.match(auditPullRequest({ body, files: [] })[0], /Acceptance criteria/);
});

test("a ticked box can't say that it wasn't done", () => {
  const body = COMPLETE.replace("pass locally", "pass locally, not yet run on a tablet");
  assert.match(auditPullRequest({ body, files: [] })[0], /wasn't done/);
});

test("a changed screen needs its states and a screenshot", () => {
  const paths = ["apps/web/src/features/menu/menu.tsx", "tests/menu.test.ts"];
  assert.equal(audit(paths).length, 2);
  assert.deepEqual(audit(paths, STATES), []);
  assert.equal(audit(paths, STATES.replace("- [x] Empty", "- [ ] Empty")).length, 1);
});

test("each rule fails without its companion file, and passes with it or with a reason", () => {
  const code = "packages/core/src/pricing.ts";
  const route = "apps/web/src/app/api/v1/orders/route.ts";
  const cases = [
    [[code], "packages/core/src/pricing.test.ts", "No tests"],
    [[route, "tests/x.test.ts"], "docs/reference/api.md", "No API docs"],
    [["apps/web/.env.example"], "docs/reference/environment.md", "No env docs"],
    [["pnpm-lock.yaml"], "apps/web/package.json", "Lockfile only"],
  ];
  for (const [paths, companion, label] of cases) {
    assert.equal(audit(paths).length, 1, label);
    assert.equal(audit(paths, `\n${label}: n/a\n`).length, 1, "a reason must say something");
    assert.deepEqual(audit([...paths, companion]), [], label);
    assert.deepEqual(audit(paths, `\n${label}: a rename that changes nothing\n`), [], label);
  }
});

test("a new migration needs new types, and an old one is never edited", () => {
  const change = (status, ...more) =>
    auditPullRequest({
      body: COMPLETE,
      files: [{ status, path: MIGRATION }, ...files("tests/database.test.ts", ...more)],
    });
  assert.match(change("A")[0], /db:types/);
  assert.deepEqual(change("A", TYPES), []);
  assert.match(change("M", TYPES)[0], /existing migration/);
  assert.match(change("D", TYPES)[0], /existing migration/);
});

test("tooling and the app don't change together", () => {
  const paths = ["scripts/check-pr.mjs", "packages/core/src/x.ts", "packages/core/src/x.test.ts"];
  assert.match(audit(paths)[0], /tooling/);
  assert.deepEqual(audit(["CLAUDE.md", ".github/workflows/ci.yml"]), []);
});

test("secrets and scratch files are refused", () => {
  const paths = [".env", "apps/web/.env.local", "tmp/run.json", "tmp-login.json", "pr.md"];
  assert.equal(audit(paths).length, paths.length);
  const removed = [{ status: "D", path: "apps/web/.env.local" }];
  assert.deepEqual(auditPullRequest({ body: COMPLETE, files: removed }), []);
});

test("raising or deleting the bundle budget needs a reason", () => {
  const paths = ["apps/web/bundle-budget.json"];
  const check = (after, extra) =>
    audit(paths, extra, { budget: { before: '{"javascript":100}', after } });
  assert.deepEqual(check('{"javascript":90}'), []);
  assert.equal(check('{"javascript":110}').length, 1);
  assert.equal(check(undefined).length, 1);
  assert.deepEqual(check('{"javascript":110}', "\nBudget raised: the menu gained a map\n"), []);
});
