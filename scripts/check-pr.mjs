/**
 * Fails a pull request that isn't ready to be audited: an unfinished description, or a diff with
 * something a ticked box can't prove. It judges completeness, not quality. See ADR 0008 and
 * docs/guides/open-a-pull-request.md.
 *
 * In CI the description arrives in PR_BODY. Before opening a pull request, save it to a file:
 *
 *   pnpm check:pr --body-file pr.md
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const REQUIRED = [
  "What and why",
  "Acceptance criteria",
  "What changed",
  "How to verify",
  "Rollout",
  "Known gaps and risks",
  "Checklist",
];

const FORBIDDEN = [
  [/(^|\/)\.env(\.(?!example$)[^/]+)?$/, "it holds secrets, which belong in the host's dashboard"],
  [/(^|\/)tmp[-/]|^pr\.md$/, "it is a scratch file"],
];

const BUDGET = "apps/web/bundle-budget.json";

const isTest = (path) => /\.test\.(ts|mjs)$/.test(path) || path.startsWith("tests/");
const isMigration = (path) => /^supabase\/migrations\/.+\.sql$/.test(path);
const isCode = (path) =>
  (/^(apps|packages)\/[^/]+\/src\/.+\.tsx?$/.test(path) && !isTest(path)) || isMigration(path);
const isUi = (path) => /^apps\/web\/src\/.+\.(tsx|css)$/.test(path);
const isRoute = (path) => /^apps\/web\/src\/app\/api\/.+\/route\.ts$/.test(path);
const isTooling = (path) =>
  /^(\.claude\/|\.githooks\/|\.github\/|scripts\/|CLAUDE\.md$|AGENTS\.md$|package\.json$)/.test(
    path,
  );

/** A ticked box whose own note says it wasn't done. */
const NOT_DONE =
  /\bnot (yet )?(been )?(checked|tested|verified|opened|run|tried)\b|\bstill (needs?|to do)\b|\bTODO\b|\bTBD\b/i;

/** `## Heading` and the text below it. The template's hints don't count as text. */
function sectionsOf(text) {
  return new Map(
    text
      .split(/^## +/m)
      .slice(1)
      .map((part) => {
        const [title, ...lines] = part.split("\n");
        return [title.trim(), lines.map((line) => line.trim()).filter(Boolean)];
      }),
  );
}

/** Leaves out empty list items, empty boxes and labels with nothing after them. */
const saysSomething = (line) => !/^([-*]|\d+\.|- \[[ x]\]|[^:]{1,40}:)$/i.test(line);

function checkDescription(text, hasUi) {
  const sections = sectionsOf(text);
  const problems = REQUIRED.filter(
    (title) => !sections.get(title)?.some((line) => saysSomething(line.replaceAll("**", ""))),
  ).map((title) => `"${title}" is missing or empty.`);
  const lines = (title) => sections.get(title) ?? [];
  const unticked = (title) => lines(title).filter((line) => line.startsWith("- [ ]"));

  if (!/^\s*Plan \/ issue:[ \t]*\S/m.test(text)) {
    problems.push('"Plan / issue:" is blank. Link the plan or issue, or write "none" and why.');
  }
  if (!lines("Acceptance criteria").some((line) => /^- \[[ x]\] +\S/i.test(line))) {
    problems.push('"Acceptance criteria" needs at least one box that can be checked.');
  }
  for (const line of lines("What changed")) {
    const layer = line.match(/^- \*\*(.+?):\*\*$/)?.[1];
    if (layer) problems.push(`"What changed" leaves ${layer} blank. Write "none" if so.`);
  }
  for (const title of ["Rollout", "Checklist"]) {
    if (unticked(title).length > 0) problems.push(`"${title}" has unticked boxes.`);
  }
  for (const title of ["Acceptance criteria", "States checked", "Rollout", "Checklist"]) {
    for (const line of lines(title)) {
      if (/^- \[x\]/i.test(line) && NOT_DONE.test(line)) {
        problems.push(`"${title}" ticks a box whose own note says it wasn't done: ${line}`);
      }
    }
  }
  if (hasUi) {
    const states = lines("States checked");
    if (states.length === 0 || unticked("States checked").some((line) => !/n\/a/i.test(line))) {
      problems.push('The screens changed. Tick every "States checked" box, or say why it is n/a.');
    }
    if (!lines("Screenshots").some((line) => /!\[.*\]\(|<img\s/i.test(line))) {
      problems.push('The screens changed, so "Screenshots" needs at least one image.');
    }
  }
  return problems;
}

/** Budgets that went up, or are gone. */
function raisedBudgets({ before = "{}", after = "{}" }) {
  const next = JSON.parse(after);
  return Object.entries(JSON.parse(before)).filter(([kind, limit]) => !(next[kind] <= limit));
}

/**
 * Everything wrong with a pull request. `files` are { status, path } from `git diff`, and `budget`
 * is the text of the bundle budget { before, after }.
 */
export function auditPullRequest({ body, files, budget = {} }) {
  const text = (body ?? "").replaceAll("\r\n", "\n").replace(/<!--[\s\S]*?-->/g, "");
  const touched = files.map(({ path }) => path);
  const changed = files.filter(({ status }) => status !== "D").map(({ path }) => path);
  // Without an honest way out, a strict rule gets an empty test instead.
  const isExcused = (label) => new RegExp(`^\\s*(- )?${label}: *\\S.{9,}`, "im").test(text);
  const problems = checkDescription(text, changed.some(isUi));

  for (const path of changed) {
    const why = FORBIDDEN.find(([pattern]) => pattern.test(path))?.[1];
    if (why) problems.push(`${path} must not be committed: ${why}.`);
  }

  const rules = [
    [
      "No tests",
      changed.some(isCode) && !touched.some(isTest),
      "The app or database changed, but no test did.",
    ],
    [
      "No API docs",
      touched.some(isRoute) && !touched.includes("docs/reference/api.md"),
      "The API changed, but docs/reference/api.md didn't.",
    ],
    [
      "No types",
      touched.some(isMigration) && !touched.includes("apps/web/src/server/db.types.ts"),
      "The database changed, but db.types.ts didn't. Run `pnpm db:types`.",
    ],
    [
      "Migration edited",
      files.some(({ status, path }) => isMigration(path) && status !== "A"),
      "An existing migration changed. Online databases won't run it again, so add a new one.",
    ],
    [
      "No env docs",
      touched.includes("apps/web/.env.example") &&
        !touched.includes("docs/reference/environment.md"),
      ".env.example changed, but docs/reference/environment.md didn't.",
    ],
    [
      "Lockfile only",
      touched.includes("pnpm-lock.yaml") &&
        !touched.some((path) => /(^|\/)package\.json$|^pnpm-workspace\.yaml$/.test(path)),
      "pnpm-lock.yaml changed without a package.json.",
    ],
    [
      "Tooling change",
      changed.some(isTooling) && changed.some((path) => isCode(path) || isUi(path)),
      "The repository's own tooling changed together with the app. Split it into its own pull request.",
    ],
    ["Budget raised", raisedBudgets(budget).length > 0, `${BUDGET} went up.`],
  ];
  for (const [label, isBroken, problem] of rules) {
    if (isBroken && !isExcused(label)) problems.push(`${problem} If that's right: "${label}: why"`);
  }
  return problems;
}

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: "pipe" });

function fileAt(revision, path) {
  try {
    return git("show", `${revision}:${path}`);
  } catch {
    return undefined;
  }
}

if (import.meta.main ?? process.argv[1]?.endsWith("check-pr.mjs")) {
  const { values } = parseArgs({
    options: {
      base: { type: "string", default: "origin/main" },
      head: { type: "string", default: "HEAD" },
      "body-file": { type: "string" },
    },
  });
  const { base, head } = values;
  const file = values["body-file"];
  const files = git("diff", "--name-status", "--no-renames", `${base}...${head}`)
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, path] = line.split("\t");
      return { status, path };
    });
  const problems = auditPullRequest({
    body: file ? readFileSync(file, "utf8") : process.env.PR_BODY,
    files,
    budget: {
      before: fileAt(git("merge-base", base, head).trim(), BUDGET),
      after: fileAt(head, BUDGET),
    },
  });
  if (problems.length > 0) {
    console.error(`This pull request isn't ready for its audit:\n`);
    for (const problem of problems) {
      console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : `  - ${problem}`);
    }
    console.error("\nWhat each part is for: docs/guides/open-a-pull-request.md");
    process.exit(1);
  }
  console.log(`Ready for audit: ${files.length} file(s) checked, description complete.`);
}
