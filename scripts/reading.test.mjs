import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { headingId, readingMinutes } from "../src/lib/reading.ts";
import { readEssays, readPost } from "../src/lib/posts.ts";

const words = (count) => "word ".repeat(count);

test("reading time counts only what a reader sees", () => {
  assert.equal(readingMinutes("Short."), 1);
  assert.equal(readingMinutes(words(238 * 4)), 4);
  const hidden = [
    "import Figure from './Figure.astro'",
    "```js\n" + words(900) + "\n```",
    "1. Run this.\n\n   ```sh\n   " + words(900) + "\n   ```",
    "{/* " + words(900) + " {path()} */}",
    "[link](https://example.com/" + "long/".repeat(900) + ")",
    `<Figure note="${words(900)}">A caption.</Figure>`,
    "<style>" + words(900) + "</style>",
  ];
  assert.equal(readingMinutes(words(238 * 3) + hidden.join("\n\n")), 3);
});

test("headings get stable addresses, unique within a page", () => {
  const used = new Set();
  assert.equal(
    headingId("post-1", "What’s in a blink?", used),
    "post-1-what-s-in-a-blink",
  );
  assert.equal(
    headingId("post-1", "What’s in a blink?", used),
    "post-1-what-s-in-a-blink-2",
  );
  assert.equal(headingId("post-1", "?", used), "post-1-section");
  assert.equal(
    headingId("post-1", "A naïve guess", used),
    "post-1-a-naive-guess",
  );
});

test("Markdown and Astro articles list their sections", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-sections-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const meta =
    "title: Example\ntopic: Audio\ndate: 2026-01-01\nsummary: A test.\ndraft: false\n";
  await mkdir(join(dir, "posts"));
  await writeFile(
    join(dir, "posts/sample.md"),
    `---\n${meta}---\n## First *part*\n\nWords.\n\n### Detail\n\n## Second\n\nWords.`,
  );
  const [post] = readPost("sample.md", dir);
  assert.deepEqual(post.headings, [
    { depth: 2, slug: "sample-first-part", text: "First part" },
    { depth: 3, slug: "sample-detail", text: "Detail" },
    { depth: 2, slug: "sample-second", text: "Second" },
  ]);
  assert.match(post.html, /<h2 id="sample-first-part">/);
  assert.equal(post.minutes, 1);

  await mkdir(join(dir, "essays/drawn"), { recursive: true });
  await writeFile(join(dir, "essays/drawn/post.yaml"), meta);
  await writeFile(
    join(dir, "essays/drawn/index.astro"),
    '<h2 id="signal">The <em>signal</em></h2><p>Words.</p><h2>Unnamed</h2>',
  );
  const [essay] = readEssays(join(dir, "essays"));
  assert.deepEqual(essay.headings, [
    { depth: 2, slug: "signal", text: "The signal" },
  ]);
});

// Runs the real script. A figure's stage once stopped the line on Research.
test("the header line follows the page, not a stage inside a figure", async () => {
  const source = await readFile("src/scripts/scroll.js", "utf8");
  const progress = (around) => {
    const line = {};
    const box = (scrollTop) => ({
      scrollTop,
      scrollHeight: 1600,
      clientHeight: 600,
      addEventListener() {},
    });
    const figure = box(0);
    const nodes = {
      header: { style: { setProperty: (key, value) => (line[key] = value) } },
      main: { closest: () => around },
      ".stage": figure,
    };
    const document = {
      body: {},
      scrollingElement: box(250),
      querySelector: (name) => nodes[name],
    };
    const observer = class {
      observe() {}
    };
    new Function(
      "document",
      "window",
      "ResizeObserver",
      "requestAnimationFrame",
      source,
    )(document, { addEventListener() {} }, observer, (draw) => draw());
    return line["--progress"];
  };
  assert.equal(progress(null), 0.25);
  // The motion study puts the whole page inside a stage that scrolls.
  const stage = { scrollTop: 500, scrollHeight: 1600, clientHeight: 600 };
  assert.equal(progress({ ...stage, addEventListener() {} }), 0.5);
});
