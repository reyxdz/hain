/**
 * Fails when a plan claims more than it has done:
 *
 * 1. Its status says "Complete" while a phase in its Progress table isn't.
 * 2. A phase says it's done while boxes in that phase are still unticked. A phase that says why
 *    they stay open ("Partly", "Deferred", "Superseded") is fine.
 * 3. The list in docs/plans/README.md shows a different status than the plan.
 */
import { readdirSync, readFileSync } from "node:fs";

const isDone = (status) => /^(complete|done)/i.test(status);
const explainsWhy = (status) => /supersed|defer|partly|partial|not started|remains/i.test(status);
const statusOf = (text) => text.match(/^- \*\*Status:\*\*\s*(.+)$/m)?.[1].trim() ?? "";

/** Everything a plan claims but hasn't done. */
export function checkPlan(text) {
  const status = statusOf(text);
  // `| 2. Payments | 3 / 5 | In progress |`
  const phases = [...text.matchAll(/^\|\s*(\d+)\.[^|]*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/gm)].map(
    ([, number, steps, phaseStatus]) => {
      const [, ticked, total] = steps.match(/^(\d+)\s*\/\s*(\d+)$/) ?? [];
      return { number, status: phaseStatus, hasAllSteps: total > 0 && ticked === total };
    },
  );
  const openBoxes = (number) => {
    const section = text.split(/^#{1,2} /m).find((part) => part.startsWith(`Phase ${number} `));
    return section?.match(/^\s*- \[ \]/gm)?.length ?? 0;
  };

  const problems = [];
  for (const phase of phases) {
    const isFinished = isDone(phase.status) || phase.hasAllSteps;
    if (/^(complete|done)\.?$/i.test(status) && !isFinished) {
      problems.push(`the plan is "${status}", but phase ${phase.number} is "${phase.status}"`);
    }
    const open = openBoxes(phase.number);
    if (isFinished && !explainsWhy(phase.status) && open > 0) {
      problems.push(`phase ${phase.number} is "${phase.status}" with ${open} box(es) unticked`);
    }
  }
  return problems;
}

/** Plans whose status in the list differs, up to the first comma, semicolon or full stop. */
export function checkList(list, plans) {
  const short = (status) => status.split(/[,;.]/)[0].trim().toLowerCase();
  return Object.entries(plans).flatMap(([file, text]) => {
    const row = list.split("\n").find((line) => line.includes(`(${file})`));
    if (!row) return [`${file} is missing from docs/plans/README.md`];
    const listed = row.split("|").at(-2) ?? "";
    return short(listed) === short(statusOf(text))
      ? []
      : [`${file} is "${statusOf(text)}", but docs/plans/README.md says "${listed.trim()}"`];
  });
}

if (import.meta.main ?? process.argv[1]?.endsWith("check-plan-status.mjs")) {
  const plans = Object.fromEntries(
    readdirSync("docs/plans")
      .filter((file) => /^\d{4}-.*\.md$/.test(file))
      .map((file) => [file, readFileSync(`docs/plans/${file}`, "utf8")]),
  );
  const problems = [
    ...Object.entries(plans).flatMap(([file, text]) =>
      checkPlan(text).map((problem) => `${file}: ${problem}`),
    ),
    ...checkList(readFileSync("docs/plans/README.md", "utf8"), plans),
  ];
  if (problems.length > 0) {
    console.error(`Plans that claim more than they did:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`Checked ${Object.keys(plans).length} plan(s).`);
}
