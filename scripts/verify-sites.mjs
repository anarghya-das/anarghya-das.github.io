import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Run after each target has passed its own link and metadata checks.
const files = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
    .sort();
const stablePath = (file) =>
  file.replace(/^(_astro\/.+)\.[\w-]+(\.[a-z\d]+)$/i, "$1$2");
const normalizeAssetUrls = (content) =>
  content.replace(/(_astro\/[^"/\s,]+)\.[\w-]+(\.[a-z\d]+)/gi, "$1$2");
const indexedFiles = (dir) => {
  const index = new Map();
  for (const file of files(dir)) {
    const key = stablePath(file);
    assert(!index.has(key), "Duplicate normalized release file " + key);
    index.set(key, file);
  }
  return index;
};
const primary = indexedFiles("dist");
const mirror = indexedFiles("dist-ub");
const legacyCV = "cv/Anarghya_CV.pdf";
assert.deepEqual(
  [...mirror.keys()].sort(),
  [...primary.keys(), legacyCV].sort(),
  "Different release file lists",
);

for (const file of [...primary.keys(), legacyCV]) {
  const primaryFile = file === legacyCV ? "anarghya_cv.pdf" : primary.get(file);
  const mirrorFile = mirror.get(file);
  const page = readFileSync(join("dist", primaryFile));
  const buffalo = readFileSync(join("dist-ub", mirrorFile));
  if (page.equals(buffalo)) continue;
  // Allow the mirror's own sitemap location, navigation prefix and analytics host.
  if (/\.(html|xml)$/.test(file)) {
    // Astro's asset hashes include the configured deployment base path.
    const normalized = normalizeAssetUrls(buffalo.toString())
      .replaceAll(
        "https://www.acsu.buffalo.edu/~anarghya/",
        "https://anarghya-das.github.io/",
      )
      .replaceAll("/~anarghya/", "/")
      .replaceAll(
        'data-host="www.acsu.buffalo.edu"',
        'data-host="anarghya-das.github.io"',
      );
    if (normalized === normalizeAssetUrls(page.toString())) continue;
  }
  assert.fail("GitHub Pages and Buffalo differ in " + file);
}
console.log(
  "Verified both releases match across",
  primary.size,
  "files and the legacy Buffalo CV",
);
