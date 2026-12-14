// Builds the production site into the local preview folder, optionally with design studies.
import { join } from "node:path";
import { cp, rm } from "node:fs/promises";
const root = join(import.meta.dir, "..");
process.chdir(root);
const env = {
  ...process.env,
  REVIEW_DRAFTS: "0",
  UB_BUILD: "",
};
const result = Bun.spawnSync(["bun", "run", "build"], {
  env,
  stdout: "inherit",
  stderr: "inherit",
});
if (result.exitCode !== 0) process.exit(result.exitCode);
await rm("out", { recursive: true, force: true });
await cp("dist", "out", { recursive: true });
if (process.argv.includes("--concepts")) await import("../designs/preview.js");
