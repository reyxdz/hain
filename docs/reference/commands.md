# Commands

Run these from the main folder.

| Command                           | What it does                                                               |
| --------------------------------- | -------------------------------------------------------------------------- |
| `pnpm run setup`                  | Installs everything, creates `.env.local` and turns on the Git hooks       |
| `pnpm dev`                        | Starts the app on `localhost:3000`                                         |
| `pnpm db:up`, `pnpm db:down`      | Starts or stops the local database                                         |
| `pnpm db:reset`                   | **Deletes local data** and loads the sample restaurants again              |
| `pnpm db:types`                   | Updates `db.types.ts` after a database change                              |
| `pnpm check`                      | Lint, types, tests, unused code and docs. Runs before every push           |
| `pnpm lint`                       | Formatting and code style. Add `--write` to fix what it can                |
| `pnpm typecheck`                  | TypeScript, for every package                                              |
| `pnpm test`                       | Core, database and script tests                                            |
| `pnpm unused`                     | Finds unused files, exports and packages                                   |
| `pnpm docs:check`                 | Finds broken links, and plans that claim more than they did                |
| `pnpm build`                      | Builds the app for production                                              |
| `pnpm check:bundle`               | Measures what a guest downloads, against `bundle-budget.json`. Build first |
| `pnpm check:commits`              | Finds AI credit in commits that aren't on `main` yet                       |
| `pnpm check:pr --body-file pr.md` | Runs `pr-audit` on this computer, before you open the pull request         |
| `pnpm screenshot '{…}'`           | Saves a picture of a screen, for a pull request                            |
