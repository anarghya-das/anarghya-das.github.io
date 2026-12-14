import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { catalog, readEssays } from "../src/lib/posts.ts";
import { waves } from "../src/lib/phase.ts";

test("interactive drafts, custom Astro stories and Markdown share one catalog", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "portfolio-essays-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const create = (...args) =>
    execFileSync(
      process.execPath,
      [resolve("scripts/blog.mjs"), "new", ...args],
      { cwd, stdio: "pipe" },
    );
  const blog = join(cwd, "src/content/blog");
  const essays = join(cwd, "src/content/essays");
  await mkdir(join(blog, "posts"), { recursive: true });
  create("My post");
  create("--mdx", "A story");
  create("--astro", "An essay");
  assert.throws(() => create("--mdx", "My post"), /already uses/);
  assert.throws(() => create("An essay"), /already uses/);
  assert.equal(readEssays(essays, false).length, 0);
  const examples = readEssays(essays, true);
  assert.deepEqual(examples.map((s) => s.levels[0].component).sort(), [
    "a-story/index.mdx",
    "an-essay/index.astro",
  ]);
  const folder = join(essays, "a-story");
  const meta = join(folder, "post.yaml");
  const raw = await readFile(meta, "utf8");
  await writeFile(
    meta,
    raw.replace("draft: true", "draft: false") + "paper: scirep-2026\n",
  );
  await writeFile(join(folder, "research.astro"), "<p>Methods</p>");
  const [story] = catalog(blog, essays);
  assert.equal(story.paper.id, "scirep-2026");
  assert.deepEqual(
    story.levels.map((l) => l.id),
    ["a-story-1", "a-story-3"],
  );
  assert.equal(story.multi, true);
  await writeFile(join(blog, "posts/unsafe.mdx"), 'throw Error("untrusted")');
  await writeFile(join(blog, "posts/unsafe.astro"), 'throw Error("untrusted")');
  assert.equal(catalog(blog).length, 0);
  await writeFile(
    join(blog, "posts/a-story.md"),
    "---\n" + raw.replace("draft: true", "draft: false") + "---\nWords",
  );
  assert.throws(() => catalog(blog, essays), /Duplicate blog slug/);
  await writeFile(join(folder, "index.astro"), "<p>Duplicate</p>");
  assert.throws(() => readEssays(essays), /Expected one/);
});

test("phase mixer uses the same scale at reinforcement and cancellation", () => {
  assert.equal(waves(0).peak, "2.00");
  assert.equal(waves(90).peak, "1.41");
  assert.equal(waves(180).peak, "0.00");
  assert.match(waves(180).traces[2], /^(?:[ML]\d+ 314\.00)+$/);
  assert.equal(waves(360).peak, "2.00");
});
