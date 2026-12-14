import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stringify } from "yaml";

test("editorial lifecycle and publishing boundaries", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-blog-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  process.env.BLOG_DIR = dir;
  await mkdir(join(dir, "posts"));
  const file = join(dir, "posts", "sample-post.md");
  const save = (fields, body = "A **guest** post.") =>
    writeFile(file, "---\n" + stringify(fields) + "---\n" + body);
  let n = 0;
  const load = () => import("../src/lib/posts.ts?test=" + ++n);
  await save({ draft: true, cover: "/uploads/private.png" });
  assert.equal((await load()).stories.length, 0);
  assert.equal((await load()).images.size, 0);
  await save({ title: "Not approved" });
  assert.equal((await load()).stories.length, 0);
  const published = {
    draft: false,
    title: "Example",
    topic: "Audio",
    date: "2026-01-01",
    summary: "A test.",
    authors: [{ name: "A", affiliation: "Example Lab" }, { name: "B" }],
  };
  await save(published);
  const [story] = (await load()).stories;
  assert.equal(story.multi, false);
  assert.equal(story.authors.length, 2);
  assert.equal(story.paper, undefined);
  assert.match(story.levels[0].html, /<strong>guest<\/strong>/);
  await save(
    {
      ...published,
      engineering: "Second",
      research: "Third",
      paper: "scirep-2026",
    },
    "<script>alert(1)</script>\n\n![example](/uploads/test.png)",
  );
  const edited = await load();
  assert.equal(edited.stories[0].levels.length, 3);
  assert.equal(edited.stories[0].paper.id, "scirep-2026");
  assert.doesNotMatch(edited.stories[0].levels[0].html, /<script>/);
  assert.match(
    edited.stories[0].levels[0].html,
    /src="\/uploads\/test\.png\.webp"/,
  );
  assert.deepEqual([...edited.images], ["uploads/test.png"]);
  await save({ ...published, paper: "missing" });
  await assert.rejects(load, /Unknown published work/);
  await save({ ...published, cover: "/uploads/..\/private.png", alt: "test" });
  await assert.rejects(load, /URL-safe/);
  await rm(file);
  assert.equal((await load()).stories.length, 0);
});

test("import a single reviewed draft and only its media", async (t) => {
  const source = await mkdtemp(join(tmpdir(), "editor-"));
  const target = await mkdtemp(join(tmpdir(), "reviewed-"));
  t.after(async () => {
    for (const dir of [source, target])
      await rm(dir, { recursive: true, force: true });
  });
  for (const dir of [source, target]) await mkdir(join(dir, "posts"));
  await mkdir(join(source, "uploads"));
  const fields = {
    draft: true,
    title: "Field notes",
    summary: "Notes",
    topic: "Hearing",
    date: "2026-12-12",
  };
  await writeFile(
    join(source, "posts/notes.md"),
    "---\n" + stringify(fields) + "---\n![Figure](/uploads/result.png)",
  );
  for (const name of ["result", "other"])
    await writeFile(join(source, "uploads", name + ".png"), name);
  process.env.BLOG_DIR = source;
  const { accept } = await import("./accept.mjs");
  await accept("notes", source, target);
  process.env.BLOG_DIR = target;
  const { stories } = await import("../src/lib/posts.ts?reviewed");
  assert.equal(stories.length, 1);
  assert.equal(stories[0].draft, false);
  const { readdir } = await import("node:fs/promises");
  assert.deepEqual(await readdir(join(target, "uploads")), ["result.png"]);
  await assert.rejects(accept("../notes", source, target), /slug/);
});
