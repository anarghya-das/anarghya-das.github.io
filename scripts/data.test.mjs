import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { person } from "../src/lib/data.ts";

test("website records are independent of the caller's data directory", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "website-caller-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, "data"));
  writeFileSync(join(cwd, "data", "contact.yaml"), "invalid: [");
  const source = new URL("../src/lib/data.ts", import.meta.url);
  const result = execFileSync(
    process.execPath,
    [
      "-e",
      `import { person } from ${JSON.stringify(source.href)}; console.log(person.name)`,
    ],
    { cwd, encoding: "utf8" },
  );
  assert.equal(result.trim(), person.name);
});
