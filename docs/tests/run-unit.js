// Windows terminals can report a lowercase drive letter, which makes Vitest load
// itself twice and fail. Start it from the path as the file system spells it.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { resolve } from "node:path";

const cwd = realpathSync.native(process.cwd());
const { status } = spawnSync(
  process.execPath,
  [
    resolve(cwd, "node_modules/vitest/vitest.mjs"),
    "run",
    ...process.argv.slice(2),
  ],
  { cwd, stdio: "inherit" },
);
process.exit(status ?? 1);
