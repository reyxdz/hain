/**
 * Rejects commits that credit an AI tool, in the message or as author or committer. See ADR 0006.
 *
 *   node scripts/check-commit-msg.mjs .git/COMMIT_EDITMSG    # the commit being made
 *   node scripts/check-commit-msg.mjs --range main..HEAD     # every commit in a range
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const TOOLS =
  "cursor|claude|anthropic|copilot|codex|chatgpt|openai|gemini|devin|aider|windsurf|cody|tabnine";

// Names of tools, not a guess at what looks automated: rejecting a real person is worse.
const AI_NAME = new RegExp(`\\b(${TOOLS})\\b`, "i");
// GitHub's own noreply addresses are real people hiding their email, so they are fine.
const AI_EMAIL =
  /cursoragent|@cursor\.com|@anthropic\.com|@openai\.com|\[bot\]|\bbot@|@[\w.-]+\.ai\b/i;

const FOOTERS = [
  /🤖/u,
  new RegExp(`\\b(generated|assisted|written|authored) (with|by)\\b.*\\b(${TOOLS}|ai)\\b`, "i"),
  /claude\.ai\/|^claude-session:/i,
];

const isAi = (person) => AI_NAME.test(person) || AI_EMAIL.test(person);

/** The lines of a message, and the people on the commit, that credit an AI tool. */
export function findAttribution(message, people = []) {
  const lines = message
    // Git removes its own notes and the diff below this line only after the hook has run.
    .split("\n# ------------------------ >8")[0]
    .split("\n")
    .filter((line) => !line.startsWith("#"))
    .filter((line) => {
      const coAuthor = line.match(/^\s*co-authored-by:(.+)$/i)?.[1];
      return coAuthor ? isAi(coAuthor) : FOOTERS.some((footer) => footer.test(line));
    });
  return [...lines.map((line) => line.trim()), ...new Set(people.filter(isAi))];
}

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

function commitsIn(range) {
  return git("log", "--format=%h %s%x1f%an <%ae>%x1f%cn <%ce>%x1f%B%x1e", range)
    .split("\x1e")
    .filter((record) => record.trim())
    .map((record) => {
      const [title, author, committer, message] = record.trim().split("\x1f");
      return { title, message, people: [author, committer] };
    });
}

if (import.meta.main ?? process.argv[1]?.endsWith("check-commit-msg.mjs")) {
  const [first, range] = process.argv.slice(2);
  const commits =
    first === "--range"
      ? commitsIn(range)
      : [
          {
            title: "This commit",
            message: readFileSync(first, "utf8"),
            people: [git("var", "GIT_AUTHOR_IDENT"), git("var", "GIT_COMMITTER_IDENT")],
          },
        ];
  const found = commits.flatMap(({ title, message, people }) =>
    findAttribution(message, people).map((text) => `  ${title}\n    ${text.trim()}`),
  );
  if (found.length > 0) {
    console.error(`An AI tool is credited here:\n\n${found.join("\n")}\n
Commits belong to the person alone (CLAUDE.md, ADR 0006). Remove the line, or set your own
git user.name and user.email, and commit again. Don't use --no-verify: CI runs this too, and
GitHub never forgets a co-author it has seen once.`);
    process.exit(1);
  }
  console.log(`Checked ${commits.length} commit(s). No AI attribution.`);
}
