import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Run after each target has passed its own link and metadata checks.
const files = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
    .sort();
const primary = files("dist");
const legacyCV = "cv/Anarghya_CV.pdf";
assert.deepEqual(
  files("dist-ub"),
  [...primary, legacyCV].sort(),
  "Different release file lists",
);

for (const file of [...primary, legacyCV]) {
  const page = readFileSync(
    join("dist", file === legacyCV ? "anarghya_cv.pdf" : file),
  );
  const mirror = readFileSync(join("dist-ub", file));
  if (page.equals(mirror)) continue;
  // Allow the mirror's own sitemap location, navigation prefix and analytics host.
  if (/\.(html|xml)$/.test(file)) {
    const normalized = mirror
      .toString()
      .replaceAll(
        "https://www.acsu.buffalo.edu/~anarghya/",
        "https://anarghya-das.github.io/",
      )
      .replaceAll("/~anarghya/", "/")
      .replaceAll(
        'data-host="www.acsu.buffalo.edu"',
        'data-host="anarghya-das.github.io"',
      );
    if (normalized === page.toString()) continue;
  }
  assert.fail("GitHub Pages and Buffalo differ in " + file);
}
console.log(
  "Verified both releases match across",
  primary.length,
  "files and the legacy Buffalo CV",
);
