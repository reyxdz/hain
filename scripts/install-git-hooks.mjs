/** Points this clone's hooks at .githooks/. Git won't share hooks on its own. */
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: "pipe" }).trim();

let current = "";
try {
  current = git("config", "--get", "core.hooksPath");
} catch {
  // Git exits with 1 when it isn't set yet.
}
if (current && current !== ".githooks") {
  console.warn(`Git hooks: core.hooksPath is already ${current}, so it was left alone.`);
} else {
  git("config", "core.hooksPath", ".githooks");
  console.log("Git hooks are on.");
}
