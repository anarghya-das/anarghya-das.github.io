import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { person, role, affiliation, site } from "../src/lib/data.ts";

const paper = "#f9f6ee",
  ink = "#26231d",
  copper = "#ae371a",
  line = "#d9d2c6";
const block = (width, height, background, left, top) => ({
  input: { create: { width, height, channels: 4, background } },
  left,
  top,
});

// Sharp measures the actual glyphs on the build host. Escape CMS text before Pango sees it.
const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
async function label(value, left, center, width, height, size, options = {}) {
  const {
    font = "serif",
    color = ink,
    tracking = -0.04,
    period = false,
    spacing = -0.045,
    right = false,
  } = options;
  const content =
    escape(value) +
    (period ? '<span foreground="' + copper + '">.</span>' : "");
  const type = sharp({
    text: {
      text:
        '<span foreground="' +
        color +
        '" letter_spacing="' +
        Math.round(tracking * size * 1024) +
        '">' +
        content +
        "</span>",
      font: font + " " + size,
      rgba: true,
      spacing: Math.round(spacing * size),
    },
  });
  const { data, info } = await type
    .resize({ width, height, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    input: data,
    left: right ? left + width - info.width : left,
    top: Math.round(center - info.height / 2),
  };
}
const meta = { font: "monospace", color: copper, tracking: 0.065 };
const italic = { font: "serif italic", tracking: -0.025 };

async function profile() {
  const photo = await sharp("src/assets/portrait.jpeg")
    .resize(627, 806)
    .extract({ left: 68, top: 56, width: 490, height: 630 })
    .png()
    .toBuffer();
  return [
    { input: photo, left: 710, top: 0 },
    await label(role.title.toUpperCase(), 62, 72, 590, 35, 24, meta),
    await label(affiliation, 62, 116, 590, 50, 39, italic),
    await label(
      person.name.replace(/ (\S+)$/, "\n$1"),
      60,
      296,
      590,
      239,
      148,
      { period: true, tracking: -0.055, spacing: -0.14 },
    ),
    block(590, 2, line, 62, 447),
    await label(
      site.tagline.replace(" and ", " and\n"),
      62,
      529,
      590,
      108,
      42,
      { font: "sans-serif", tracking: -0.03, spacing: 0.05 },
    ),
  ];
}

// Each article gets a small, repeatable wavelet ornament derived from its slug.
function wavelet(id) {
  const seed = Array.from(id).reduce(
    (n, c) => (31 * n + c.charCodeAt(0)) >>> 0,
    0,
  );
  const frequency = 4 + (seed % 6);
  const spread = 46 + ((seed >>> 8) & 15);
  const paths = Array.from({ length: 12 }, (_, i) => {
    let d = "";
    for (let x = 0; x <= 400; x += 2) {
      const t = (x - 200) / spread;
      const y =
        60 -
        42 *
          Math.exp((-t * t) / 2) *
          Math.cos(t * (frequency + i * 0.2) + (seed % 7));
      d += (x ? "L" : "M") + x + "," + y.toFixed(1);
    }
    return '<path d="' + d + '" opacity="' + (i ? 0.35 : 1) + '"/>';
  });
  return {
    input: Buffer.from(
      `<svg width="400" height="120" fill="none" stroke="${copper}" stroke-width="2">${paths.join("")}</svg>`,
    ),
    left: 738,
    top: 486,
  };
}

// Aim for similar line lengths. Leave short titles intact and keep every word.
function headline(title, columns) {
  const words = title.split(/\s+/);
  const rows = Math.ceil(title.length / columns);
  const lines = [];
  for (let remaining = rows; remaining > 1 && words.length > 1; remaining--) {
    const target = words.join(" ").length / remaining;
    let row = words.shift();
    while (
      words.length >= remaining &&
      row.length + (words[0].length + 1) / 2 < target
    ) {
      row += " " + words.shift();
    }
    lines.push(row);
  }
  return [...lines, words.join(" ")].join("\n");
}

// Bound the layout cost of unusually long CMS fields. The post itself stays intact.
const clip = (value, max) =>
  value.length <= max
    ? value
    : Array.from(value)
        .slice(0, max - 1)
        .join("")
        .trimEnd() + "…";

async function article(out, { id, authors, title, topic, date, cover }) {
  const width = cover ? 590 : 1076;
  const by = authors.map((a) => a.name).join(", ");
  const layers = [
    await label(
      clip(topic, 60).toUpperCase(),
      62,
      76,
      cover ? width : 750,
      42,
      25,
      meta,
    ),
    await label(
      headline(clip(title, 160), cover ? 18 : 28),
      60,
      285,
      width,
      325,
      cover ? 82 : 119,
    ),
    block(width, 2, line, 62, 482),
    await label(clip(by, 100), 62, 542, cover ? width : 640, 76, 43, italic),
  ];
  if (cover) {
    const image = await sharp(join(out, "uploads", cover.split("/").pop()))
      .autoOrient()
      .resize(490, 630)
      .png()
      .toBuffer();
    layers.push({ input: image, left: 710, top: 0 });
  } else {
    const published = new Date(date).toLocaleDateString("en-US", {
      dateStyle: "medium",
      timeZone: "UTC",
    });
    layers.push(
      await label(published.toUpperCase(), 888, 76, 250, 42, 24, {
        ...meta,
        color: "#655f55",
        right: true,
      }),
      wavelet(id),
    );
  }
  return layers;
}

export async function writeCards(out, stories) {
  const dir = join(out, "social");
  await mkdir(dir, { recursive: true });
  const write = (name, layers) =>
    sharp({
      create: { width: 1200, height: 630, channels: 3, background: paper },
    })
      .composite(layers)
      .png()
      .toFile(join(dir, name + ".png"));
  await write("profile", await profile());
  for (const story of stories)
    await write("post-" + story.id, await article(out, story));
}
