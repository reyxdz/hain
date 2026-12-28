/** Fails when a relative link in a markdown file leads nowhere. */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "*.md"], {
  encoding: "utf8",
})
  .split("\n")
  .filter((file) => file && existsSync(file));

const broken = files.flatMap((file) => {
  let isCode = false;
  return readFileSync(file, "utf8")
    .split("\n")
    .flatMap((line, index) => {
      if (/^\s*```/.test(line)) isCode = !isCode;
      if (isCode) return [];
      return [...line.replace(/`[^`]*`/g, "").matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)]
        .map(([, target]) => target.split("#")[0])
        .filter((path) => path && !/^(https?|mailto):/.test(path))
        .filter((path) => !existsSync(resolve(dirname(file), path)))
        .map((path) => `  ${file}:${index + 1}  ->  ${path}`);
    });
});

if (broken.length > 0) {
  console.error(`Broken links:\n${broken.join("\n")}`);
  process.exit(1);
}
console.log(`Checked the links in ${files.length} markdown files.`);
