/** Creates apps/web/.env.local from its example. Never overwrites an existing one. */
import { constants, copyFileSync } from "node:fs";

const file = new URL("../apps/web/.env.local", import.meta.url);
try {
  copyFileSync(new URL("../apps/web/.env.example", import.meta.url), file, constants.COPYFILE_EXCL);
  console.log("Created apps/web/.env.local. `pnpm db:up` prints the two keys to put in it.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Kept your apps/web/.env.local.");
}
