import {
  copyFile,
  mkdir,
  readFile,
  rm,
  writeFile,
  lstat,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { writeCards } from "./cards.mjs";
import { writeLibrary } from "../src/lib/library.js";
import { papers, topics } from "../src/lib/data.ts";
import { images, stories, blogDir } from "../src/lib/posts.ts";
import { canonical, path } from "../src/lib/urls.ts";

const out = process.env.REVIEW_DRAFTS === "1" ? ".review-assets" : ".assets";
await rm(out, { force: true, recursive: true });
await mkdir(join(out, "figures"), { recursive: true });
await writeLibrary(papers, ".", out);
// The phase mixer ships part of Three.js, so include its license with any post that uses it.
const essays = await Promise.all(
  stories
    .flatMap((story) => story.levels)
    .filter((level) => level.component)
    .map((level) =>
      readFile(join("src/content/essays", level.component), "utf8"),
    ),
);
if (essays.some((source) => source.includes("PhaseMixer"))) {
  await copyFile("node_modules/three/LICENSE", join(out, "three-LICENSE.txt"));
}
const fontDir = join(out, "fonts");
await mkdir(fontDir);
await copyFile("src/styles/type.css", join(fontDir, "type.css"));
for (const [family, variants] of Object.entries({
  "source-sans-3": ["wght-normal", "wght-italic"],
  "source-serif-4": ["wght-normal", "wght-italic"],
  "ibm-plex-mono": ["400-normal", "500-normal"],
})) {
  const dir = join(
    "node_modules",
    family === "ibm-plex-mono" ? "@fontsource" : "@fontsource-variable",
    family,
  );
  await copyFile(join(dir, "LICENSE"), join(fontDir, family + "-LICENSE.txt"));
  for (const variant of variants) {
    const name = family + "-latin-" + variant + ".woff2";
    await copyFile(join(dir, "files", name), join(fontDir, name));
  }
}
for (const [source, name] of [
  ["src/assets/portrait.jpeg", "portrait.jpeg"],
  ["src/scripts/scroll.js", "scroll.js"],
  ["src/scripts/portfolio.js", "portfolio.js"],
  ["src/scripts/analytics.js", "analytics.js"],
])
  await copyFile(source, join(out, name));
// Generate portrait favicons matching the homepage avatar crop.
const portraitCrop = { left: 180, top: 164, width: 440, height: 440 };
const roundIcon = (size) =>
  sharp("src/assets/portrait.jpeg")
    .extract(portraitCrop)
    .resize(size, size)
    .composite([
      {
        input: Buffer.from(
          `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
        ),
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();
await sharp("src/assets/portrait.jpeg")
  .extract(portraitCrop)
  .resize(180, 180)
  .png()
  .toFile(join(out, "apple-touch-icon.png"));
await writeFile(join(out, "favicon.png"), await roundIcon(64));
const icoFrames = await Promise.all(
  [16, 32].map(async (size) => ({ size, data: await roundIcon(size) })),
);
const icoHeader = Buffer.alloc(6 + 16 * icoFrames.length);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(icoFrames.length, 4);
let icoOffset = icoHeader.length;
icoFrames.forEach(({ size, data }, index) => {
  const entry = 6 + 16 * index;
  icoHeader[entry] = size;
  icoHeader[entry + 1] = size;
  icoHeader.writeUInt16LE(1, entry + 4);
  icoHeader.writeUInt16LE(32, entry + 6);
  icoHeader.writeUInt32LE(data.length, entry + 8);
  icoHeader.writeUInt32LE(icoOffset, entry + 12);
  icoOffset += data.length;
});
await writeFile(
  join(out, "favicon.ico"),
  Buffer.concat([icoHeader, ...icoFrames.map((f) => f.data)]),
);
await copyFile("downloads/anarghya_cv.pdf", join(out, "anarghya_cv.pdf"));
for (const { figure, screens = [] } of topics) {
  const images = screens.map(({ image }) => image);
  if (figure) images.push(figure.image);
  for (const image of images) {
    const source = "figures/" + image + ".png";
    await copyFile(source, join(out, source));
  }
}
await mkdir(join(out, "uploads"));
for (const file of images) {
  const source = join(blogDir, file);
  if (
    !(await lstat(source)).isFile() ||
    (await lstat(join(blogDir, "uploads"))).isSymbolicLink()
  )
    throw Error("Invalid blog upload " + file);
  await sharp(source, { animated: true })
    .webp({ quality: 85, effort: 5 })
    .toFile(join(out, file + ".webp"));
}
await writeFile(join(out, ".nojekyll"), "");
await writeFile(
  join(out, "robots.txt"),
  "User-agent: *\nAllow: /\nSitemap: " + canonical("sitemap-index.xml") + "\n",
);

await writeCards(out, stories);

// Static redirects preserve existing bookmarks and hashes, even on hosts without rewrite rules.
const aliases = {
  "chapters.html": "",
  "about/index.html": "",
  "writing.html": "blog/",
  ...Object.fromEntries(
    ["research", "publications", "recognition", "blog"].map((p) => [
      p + ".html",
      p + "/",
    ]),
  ),
  ...Object.fromEntries(
    stories.map((s) => ["blog-" + s.id + ".html", "blog/" + s.id + "/"]),
  ),
};
for (const [name, destination] of Object.entries(aliases)) {
  const fallback = path(destination);
  const writing =
    name === "writing.html"
      ? Object.fromEntries(
          stories.flatMap((s) =>
            [s.id, ...s.levels.map((l) => l.id)].map((key) => [
              key,
              path("blog/" + s.id + "/"),
            ]),
          ),
        )
      : {};
  const script = `const routes=${JSON.stringify(writing)}, key=location.hash.slice(1)
    const target=Object.hasOwn(routes,key)?routes[key]:${JSON.stringify(fallback)}
    location.replace(target+location.search+location.hash)`;
  const target = join(out, name);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(
    target,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page moved</title>
    <link rel="canonical" href="${canonical(destination)}"><script>${script}</script>
    <noscript><meta http-equiv="refresh" content="0;url=${fallback}"></noscript></head>
    <body><a href="${fallback}">Continue</a></body></html>`,
  );
}
if (process.env.UB_BUILD) {
  await mkdir(join(out, "cv"));
  await copyFile(
    join(out, "anarghya_cv.pdf"),
    join(out, "cv", "Anarghya_CV.pdf"),
  );
}
