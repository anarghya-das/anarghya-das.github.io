import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "parse5";
import sharp from "sharp";
import assert from "node:assert/strict";
import { canonical, deployment, path } from "../src/lib/urls.ts";
import { stories } from "../src/lib/posts.ts";

const out =
  process.env.REVIEW_DRAFTS === "1"
    ? "dist-review"
    : process.env.UB_BUILD
      ? "dist-ub"
      : "dist";
const read = (file) => readFileSync(join(out, file), "utf8");
const words = (node) =>
  node.value ?? (node.childNodes || []).map(words).join("");
const docs = new Map();
const links = [];
const sitemap = read("sitemap-0.xml");
const feed = read("rss.xml");
for (const file of readdirSync(out, { recursive: true })) {
  assert(
    !/\.(mdx?|ya?ml|env|tex|ts|py)$/.test(file),
    "Unexpected source in output: " + file,
  );
  if (!file.endsWith(".html")) continue;
  const html = read(file);
  const ids = new Set();
  const titles = new Map();
  const listed = new Map();
  let themeButtons = 0;
  let contactRows = 0;
  let cvLinks = 0;
  let preview;
  const route = file.replace(/index\.html$/, "");
  docs.set(file, ids);
  const source = new URL(route, deployment);
  function visit(node) {
    const a = Object.fromEntries(
      (node.attrs || []).map(({ name, value }) => [name, value]),
    );
    if (a.property === "og:image") preview = a.content;
    if (node.tagName === "a" && a.href === path("anarghya_cv.pdf")) {
      cvLinks++;
      assert.equal(a.target, "_blank", file + " CV tab");
      assert(
        a.rel?.split(" ").includes("noopener") && !("download" in a),
        file + " CV link",
      );
    }
    if (node.tagName === "button" && a.class === "theme-toggle") {
      assert(
        a["aria-label"] && a["aria-pressed"] != null,
        file + " theme accessibility",
      );
      themeButtons++;
    }
    if (node.tagName === "pre" && a.class?.split(" ").includes("astro-code")) {
      assert(
        a.style?.includes("--shiki-light:") &&
          a.style.includes("--shiki-dark:"),
        file + " syntax themes",
      );
    }
    if (a.id) {
      assert(!ids.has(a.id), "Duplicate ID in " + file + ": " + a.id);
      ids.add(a.id);
    }
    if (node.tagName === "h2" && a.id)
      titles.set(a.id, words(node).replace(/\s+/g, " ").trim());
    if (a["data-text"]) listed.set(a.href.slice(1), a["data-text"]);
    if (node.tagName === "script" && a.type === "application/ld+json")
      JSON.parse(node.childNodes[0].value);
    if (a.rel !== "canonical" && (a.href || a.src))
      links.push([source, new URL(a.href || a.src, source)]);
    const previousLinks = cvLinks;
    for (const child of node.childNodes || []) visit(child);
    if (route === "" && node.tagName === "footer") {
      assert.equal(
        cvLinks,
        previousLinks,
        "Home keeps its contact row in the introduction",
      );
    }
    if (a.class === "shortcuts") {
      contactRows++;
      assert.equal(
        cvLinks - previousLinks,
        1,
        file + " CV shortcut per contact row",
      );
    }
  }
  visit(parse(html));
  for (const [id, title] of listed)
    assert.equal(title, titles.get(id), file + " list of sections");
  if (html.includes('content="noindex"')) continue;
  assert.equal(themeButtons, 1, file + " theme toggle");
  const blog = route.startsWith("blog/");
  assert.equal(contactRows, blog ? 0 : 1, file + " contact rows");
  assert(
    html.includes(
      'rel="icon" type="image/png" sizes="64x64" href="' +
        path("favicon.png") +
        '"',
    ),
    file + " png favicon",
  );
  assert(
    html.includes('rel="icon" href="' + path("favicon.ico") + '"'),
    file + " ico favicon",
  );
  assert(
    html.includes(
      'rel="apple-touch-icon" sizes="180x180" href="' +
        path("apple-touch-icon.png") +
        '"',
    ),
    file + " touch icon",
  );
  assert(
    html.includes('rel="canonical" href="' + canonical(route) + '"'),
    file + " canonical",
  );
  assert(
    sitemap.includes("<loc>" + canonical(route) + "</loc>"),
    file + " sitemap",
  );
  assert(html.includes("application/ld+json"), file + " metadata");
  const story = stories.find((s) => route === "blog/" + s.id + "/");
  const card = story
    ? "social/post-" + story.id + ".png"
    : "social/profile.png";
  assert.equal(preview, canonical(card), file + " link preview");
  const { width, height } = await sharp(join(out, card)).metadata();
  assert.deepEqual([width, height], [1200, 630], file + " preview size");
}
for (const [from, to] of links) {
  if (to.origin !== deployment.origin) continue;
  assert(
    to.pathname.startsWith(deployment.pathname),
    "Outside base: " + to.href,
  );
  const file =
    decodeURIComponent(to.pathname.slice(deployment.pathname.length)) +
    (to.pathname.endsWith("/") ? "index.html" : "");
  assert(existsSync(join(out, file)), from.href + " links to missing " + file);
  if (to.hash && docs.has(file))
    assert(
      docs.get(file).has(decodeURIComponent(to.hash.slice(1))),
      from.href + " broken fragment " + to.href,
    );
}
for (const story of stories)
  assert(
    feed.includes(canonical("blog/" + story.id + "/")),
    "Missing from RSS: " + story.id,
  );
assert.equal(
  [...docs.keys()].filter((f) => /^blog\/[^/]+\/index.html$/.test(f)).length,
  stories.length,
);
for (const [icon, size] of [
  ["favicon.png", 64],
  ["apple-touch-icon.png", 180],
]) {
  const meta = await sharp(join(out, icon)).metadata();
  assert.deepEqual([meta.width, meta.height], [size, size], icon + " size");
}
assert(
  readFileSync(join(out, "favicon.ico"))
    .subarray(0, 6)
    .equals(Buffer.from([0, 0, 1, 0, 2, 0])),
  "favicon.ico header",
);
console.log(
  "Verified",
  docs.size,
  "HTML files,",
  links.length,
  "references and",
  stories.length,
  "posts for",
  deployment.href,
);
