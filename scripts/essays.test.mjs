import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { catalog, readEssays } from "../src/lib/posts.ts";
import { waves } from "../src/lib/phase.ts";
import { surfaceProjection } from "../src/lib/phase-surface.ts";
import { electrodes, trialMotion } from "../designs/trial-motion.js";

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

test("a half turn cancels at every point during playback", () => {
  for (const travel of [0, Math.PI / 3, Math.PI, 5.5]) {
    const { traces, sum } = waves(180, travel);
    assert.notEqual(traces[0], traces[1]);
    assert.ok(sum.every((value) => value === 0));
    assert.ok(waves(0, travel).sum.some((value) => value > 1.99));
  }
});

test("the projected sum stays in bounds and repeats the same waveform in depth", () => {
  for (const depth of [0, 0.25, 0.5, 0.75, 1]) {
    const project = surfaceProjection(depth);
    const offset = project(0, 0, -1).sub(project(0, 0, 1));
    for (const x of [0, 0.5, 1])
      for (const y of [-2, 0, 2]) {
        const front = project(x, y, 1),
          back = project(x, y, -1);
        for (const p of [front, back]) {
          assert.ok(p.x >= 0 && p.x <= 720);
          assert.ok(p.y >= 0 && p.y <= 300);
        }
        assert.ok(back.sub(front).distanceTo(offset) < 1e-10);
      }
  }
});

test("each flock reads the matching electrode at the three replay markers", async () => {
  const signals = JSON.parse(await readFile("figures/ear-eeg.json", "utf8"));
  const motion = trialMotion(signals);
  const markers = [-0.12, 0.12, 2.38].map((t) => Math.floor((t + 1) * 4));
  const readings = Object.fromEntries(
    electrodes.map((key, i) => [key, markers.map((j) => motion[i][j])]),
  );
  assert.deepEqual(readings, {
    L4: [3, 4, 7],
    L5: [3, 3, 6],
    L7: [3, 2, 6],
    L8: [8, 2, 9],
  });
});
