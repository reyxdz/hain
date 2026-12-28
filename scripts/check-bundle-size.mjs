/**
 * Fails when what a guest downloads to see the menu grows past apps/web/bundle-budget.json.
 *
 * Guests are on their own phones and often on slow mobile data, so this is a product limit
 * (docs/explanation/constraints.md). It counts the gzipped scripts and styles of the table page.
 * Run `pnpm build` first. Raising the budget needs a reason in the pull request (ADR 0008).
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { gzipSync } from "node:zlib";

const PAGE = "/r/[slug]/t/[tableCode]/page";
const BUILD = "apps/web/.next";
const read = (file) => readFileSync(`${BUILD}/${file}`);

/** One line for each kind of file that is over its budget, or has none. */
export function overBudget(sizes, budget) {
  return Object.entries(sizes)
    .filter(([kind, size]) => !(size <= budget[kind]))
    .map(([kind, size]) => `${kind} is ${size} bytes, over its budget of ${budget[kind]}`);
}

function menuPageFiles() {
  const { rootMainFiles } = JSON.parse(read("build-manifest.json"));
  // Next.js writes this manifest as a script that fills in a global.
  const context = vm.createContext({});
  vm.runInContext(String(read(`server/app${PAGE}_client-reference-manifest.js`)), context);
  const manifest = vm.runInContext(`globalThis.__RSC_MANIFEST[${JSON.stringify(PAGE)}]`, context);
  // The page and the layouts around it.
  const entries = (files) =>
    Object.entries(files)
      .filter(([entry]) => /\/(layout|page)$/.test(entry))
      .flatMap(([, list]) => list);
  return {
    javascript: [...rootMainFiles, ...entries(manifest.entryJSFiles)],
    css: entries(manifest.entryCSSFiles).map(({ path }) => path),
  };
}

if (import.meta.main ?? process.argv[1]?.endsWith("check-bundle-size.mjs")) {
  const sizes = Object.fromEntries(
    Object.entries(menuPageFiles()).map(([kind, files]) => [
      kind,
      [...new Set(files)].reduce((sum, file) => sum + gzipSync(read(file)).length, 0),
    ]),
  );
  console.log("The menu page downloads, in gzipped bytes:", sizes);
  // An empty list would mean Next.js changed its manifest, not that the page is free.
  if (!(sizes.javascript > 0 && sizes.css > 0)) throw new Error("Found no files to measure.");
  const problems = overBudget(
    sizes,
    JSON.parse(readFileSync("apps/web/bundle-budget.json", "utf8")),
  );
  if (problems.length > 0) {
    console.error(
      `${problems.join("\n")}\nMake the page lighter, or raise apps/web/bundle-budget.json and say why in the pull request.`,
    );
    process.exit(1);
  }
}
