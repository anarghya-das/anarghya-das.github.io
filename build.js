// Compatibility command for the existing local preview. Production builds use npm run build.
import { join } from "node:path";
import { cp, rm } from "node:fs/promises";
process.chdir(import.meta.dir);
const env = {
  ...process.env,
  REVIEW_DRAFTS: "0",
  UB_BUILD: "",
  PATH: join(import.meta.dir, ".runtime/bin") + ":" + process.env.PATH,
};
const result = Bun.spawnSync(["npm", "run", "build"], {
  env,
  stdout: "inherit",
  stderr: "inherit",
});
if (result.exitCode !== 0) process.exit(result.exitCode);
await rm("out", { recursive: true, force: true });
await cp("dist", "out", { recursive: true });
if (process.argv.includes("--concepts")) await import("./designs/preview.js");
