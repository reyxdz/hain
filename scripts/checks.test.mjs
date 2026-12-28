import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { overBudget } from "./check-bundle-size.mjs";
import { findAttribution } from "./check-commit-msg.mjs";
import { checkList, checkPlan } from "./check-plan-status.mjs";

test("finds AI credit in a message or on the commit, and leaves people alone", () => {
  for (const line of [
    "Co-Authored-By: Claude <noreply@anthropic.com>",
    "co-authored-by: Cursor <cursoragent@cursor.com>",
    "Co-authored-by: helper <1+helper[bot]@users.noreply.github.com>",
    "🤖 Generated with a tool",
    "Written by Copilot",
    "Claude-Session: https://claude.ai/code/x",
  ]) {
    assert.equal(findAttribution(`Add pins\n\n${line}`).length, 1, line);
  }
  assert.equal(findAttribution("Add pins", ["Claude <noreply@anthropic.com>"]).length, 1);
  const people = ["reyxdz <1+reyxdz@users.noreply.github.com>", "GitHub <noreply@github.com>"];
  const message = "Update CLAUDE.md\n\nCo-authored-by: Ana <ana@example.com>\n# Written by AI";
  assert.deepEqual(findAttribution(message, people), []);
});

test("the pre-commit hook refuses environment files", (t) => {
  const repo = mkdtempSync(join(tmpdir(), "hain-hooks-"));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args) => spawnSync("git", args, { cwd: repo, encoding: "utf8" });
  git("init", "-q");
  git("config", "user.email", "test@example.com");
  git("config", "user.name", "test");
  git("config", "commit.gpgsign", "false");
  git("config", "core.hooksPath", fileURLToPath(new URL("../.githooks", import.meta.url)));
  const commit = (path) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), path);
    git("add", "-f", path);
    const { status } = git("commit", "-q", "-m", "Add a file");
    git("reset", "-q");
    return status;
  };
  for (const path of [".env", "apps/web/.env.local", ".env.production"]) {
    assert.equal(commit(path), 1, path);
  }
  for (const path of ["apps/web/.env.example", "src/environment.ts"]) {
    assert.equal(commit(path), 0, path);
  }
});

test("a plan can't claim more than it did", () => {
  const plan = (status, phase, box) =>
    `# 0001. Pins\n\n- **Status:** ${status}\n\n| 1. Build | ${phase} |\n\n## Phase 1 — Build\n\n- [${box}] Do it\n\n## Acceptance\n\n- [ ] Works\n`;
  assert.deepEqual(checkPlan(plan("Complete", "1 / 1 | Done", "x")), []);
  assert.equal(checkPlan(plan("Complete", "0 / 1 | In progress", " ")).length, 1);
  assert.equal(checkPlan(plan("In progress", "1 / 1 | Built", " ")).length, 1);
  assert.deepEqual(checkPlan(plan("In progress", "0 / 1 | Partly, waits for the bank", " ")), []);

  const plans = { "0001-pins.md": plan("Complete, except printing", "1 / 1 | Done", "x") };
  const list = (status) => `| [0001](./0001-pins.md) | Pins | ${status} |`.replace("./", "");
  assert.deepEqual(checkList(list("Complete"), plans), []);
  assert.equal(checkList(list("Ready"), plans).length, 1);
  assert.equal(checkList("", plans).length, 1);
});

test("the bundle must fit its budget, and must have one", () => {
  assert.deepEqual(overBudget({ javascript: 100 }, { javascript: 100 }), []);
  assert.equal(overBudget({ javascript: 101 }, { javascript: 100 }).length, 1);
  assert.equal(overBudget({ javascript: 1 }, {}).length, 1);
});
