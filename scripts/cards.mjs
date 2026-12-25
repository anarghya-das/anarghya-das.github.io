import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import * as fontkit from "fontkit";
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

// The fonts the site serves, read from the same packages. Drawing their outlines
// gives the same card on every machine, whatever fonts it has installed.
const face = (family, subsets, variant, scope = "@fontsource-variable") =>
  subsets.map((subset) => {
    const file = `${family}-${subset}-${variant}.woff2`;
    const font = fontkit.openSync(
      join("node_modules", scope, family, "files", file),
    );
    // A variable font opens at its default weight, which can be the lightest.
    return font.variationAxes.wght ? font.getVariation({ wght: 400 }) : font;
  });
const letters = ["latin", "latin-ext", "greek"];
const serif = face("source-serif-4", letters, "wght-normal");
const serifItalic = face("source-serif-4", letters, "wght-italic");
const sans = face("source-sans-3", letters, "wght-normal");
const mono = face(
  "ibm-plex-mono",
  ["latin", "latin-ext"],
  "500-normal",
  "@fontsource",
);

// Split a line where the font file has to change, such as at a Greek letter.
function runs(line, fonts) {
  const parts = [];
  for (const char of line) {
    const font = fonts.find((f) => f.hasGlyphForCodePoint(char.codePointAt(0)));
    if (!font)
      throw Error(`The sharing card fonts cannot draw "${char}" in: ${line}`);
    const last = parts.at(-1);
    if (last?.font === font) last.text += char;
    else parts.push({ font, text: char });
  }
  return parts;
}

// Fit a label inside its box and center its ink on the given line.
function label(value, left, center, width, height, size, options = {}) {
  const {
    font = serif,
    color = ink,
    tracking = -0.03,
    period = false,
    leading = 1.08,
    right = false,
  } = options;
  const shapes = [];
  const box = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
  };
  const lines = value.split("\n");
  lines.forEach((line, row) => {
    let x = 0;
    const draw = (text, fill) => {
      for (const { font: file, text: part } of runs(text, font)) {
        const { glyphs, positions } = file.layout(part);
        const scale = size / file.unitsPerEm;
        glyphs.forEach((glyph, i) => {
          const { xAdvance, xOffset, yOffset } = positions[i];
          const path = glyph.path
            .scale(scale, -scale)
            .translate(
              x + xOffset * scale,
              row * leading * size - yOffset * scale,
            );
          if (path.commands.length) {
            const { minX, minY, maxX, maxY } = path.bbox;
            box.minX = Math.min(box.minX, minX);
            box.minY = Math.min(box.minY, minY);
            box.maxX = Math.max(box.maxX, maxX);
            box.maxY = Math.max(box.maxY, maxY);
            shapes.push(`<path fill="${fill}" d="${path.toSVG()}"/>`);
          }
          x += xAdvance * scale + tracking * size;
        });
      }
    };
    draw(line, color);
    if (period && row === lines.length - 1) draw(".", copper);
  });
  const w = box.maxX - box.minX;
  const h = box.maxY - box.minY;
  const fit = Math.min(1, width / w, height / h);
  const [outerWidth, outerHeight] = [Math.ceil(w * fit), Math.ceil(h * fit)];
  return {
    input: Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${outerWidth}" height="${outerHeight}"><g transform="scale(${fit}) translate(${-box.minX} ${-box.minY})">${shapes.join("")}</g></svg>`,
    ),
    left: right ? left + width - outerWidth : left,
    top: Math.round(center - outerHeight / 2),
  };
}
const meta = { font: mono, color: copper, tracking: 0.065 };
const italic = { font: serifItalic, tracking: -0.02 };

async function profile() {
  const photo = await sharp("src/assets/portrait.jpeg")
    .resize(627, 806)
    .extract({ left: 68, top: 56, width: 490, height: 630 })
    .png()
    .toBuffer();
  return [
    { input: photo, left: 710, top: 0 },
    label(role.title.toUpperCase(), 62, 72, 590, 35, 24, meta),
    label(affiliation, 62, 116, 590, 50, 39, italic),
    label(person.name.replace(/ (\S+)$/, "\n$1"), 60, 296, 590, 239, 148, {
      period: true,
      tracking: -0.045,
      leading: 0.98,
    }),
    block(590, 2, line, 62, 447),
    label(site.tagline.replace(" and ", " and\n"), 62, 529, 590, 108, 42, {
      font: sans,
      tracking: -0.015,
      leading: 1.2,
    }),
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
    label(
      clip(topic, 60).toUpperCase(),
      62,
      76,
      cover ? width : 750,
      42,
      25,
      meta,
    ),
    label(
      headline(clip(title, 160), cover ? 18 : 28),
      60,
      285,
      width,
      300,
      cover ? 82 : 119,
    ),
    block(width, 2, line, 62, 482),
    label(clip(by, 100), 62, 542, cover ? width : 640, 76, 43, italic),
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
      label(published.toUpperCase(), 888, 76, 250, 42, 24, {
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
