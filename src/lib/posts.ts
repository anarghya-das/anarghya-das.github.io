import { readFileSync, readdirSync, lstatSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";
import MarkdownIt from "markdown-it";
import { z } from "zod";
import type { MarkdownHeading } from "astro";
import { person, record } from "./data.ts";
import { path } from "./urls.ts";
import { headingId, readingMinutes } from "./reading.ts";

export const blogDir = resolve(process.env.BLOG_DIR || "src/content/blog");
const text = z.string().trim().min(1);
const author = z.object({
  name: text,
  affiliation: z.string().optional(),
  url: z.union([z.literal(""), z.url({ protocol: /^https?$/ })]).optional(),
});
const post = z.object({
  draft: z.unknown().optional(),
  title: text,
  summary: text,
  topic: text,
  date: z.iso.date(),
  authors: z.array(author).optional(),
  paper: z.string().optional(),
  cover: z.string().optional(),
  alt: z.string().optional(),
});
// Collect only images used by published entries. Never copy the entire uploads folder.
function upload(url: string, images: Set<string>) {
  if (
    !/^\/uploads\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(png|jpe?g|webp|avif|gif)$/i.test(
      url,
    )
  )
    throw Error("Use an image from /uploads/ with a URL-safe filename: " + url);
  images.add(url.slice(1));
  return path(url.slice(1) + ".webp");
}
const markdown = new MarkdownIt({ html: false });
const image = markdown.renderer.rules.image!;
markdown.renderer.rules.image = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  if (!(env?.images instanceof Set))
    throw Error("Missing article image collection");
  token.attrSet("src", upload(String(token.attrGet("src") || ""), env.images));
  token.attrSet("loading", "lazy");
  return image(tokens, i, options, env, renderer);
};
const link = markdown.renderer.rules.link_open;
markdown.renderer.rules.link_open = (tokens, i, options, env, renderer) => {
  const token = tokens[i],
    href = String(token.attrGet("href") || "");
  if (href.startsWith("/")) token.attrSet("href", path(href.slice(1)));
  return link
    ? link(tokens, i, options, env, renderer)
    : renderer.renderToken(tokens, i, options);
};
// Section titles give the article its list of sections, with anchors to link to.
markdown.renderer.rules.heading_open = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  if (
    !(env?.used instanceof Set) ||
    !Array.isArray(env.headings) ||
    typeof env.id !== "string"
  )
    throw Error("Missing article heading collection");
  const text = (tokens[i + 1].children ?? [])
    .map((child) => (child.type === "softbreak" ? " " : child.content))
    .join("");
  const slug = headingId(env.id, text, env.used);
  token.attrSet("id", slug);
  env.headings.push({ depth: Number(token.tag.slice(1)), slug, text });
  return renderer.renderToken(tokens, i, options);
};
export type { MarkdownHeading as Heading };
type Body = {
  minutes: number;
  headings: MarkdownHeading[];
  html?: string;
  component?: string;
};
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const review = process.env.REVIEW_DRAFTS === "1";
function story(id: string, meta: unknown, body: Body, images: Set<string>) {
  if (!slug.test(id)) throw Error("Invalid post slug: " + id);
  const { draft, cover, alt, authors, paper, ...fields } = post.parse(meta);
  if (cover && !alt?.trim()) throw Error("Missing cover description in " + id);
  return {
    ...fields,
    ...body,
    id,
    draft: draft !== false,
    images,
    cover: cover ? upload(cover, images) : undefined,
    alt,
    authors: authors?.length ? authors : [{ name: person.name, url: path() }],
    paper: paper ? record(paper) : undefined,
  };
}
export function readPost(file: string, dir = blogDir, includeDrafts = review) {
  const images = new Set<string>();
  const id = file.slice(0, -3);
  const source = join(dir, "posts", file);
  if (!lstatSync(join(dir, "posts")).isDirectory())
    throw Error("Invalid posts folder");
  if (!lstatSync(source).isFile())
    throw Error("Only regular Markdown files are allowed");
  const raw = readFileSync(source, "utf8");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) throw Error("Missing front matter in " + file);
  const meta = parse(match[1]);
  // Explicit approval is required. Missing or malformed draft flags stay private.
  const draft = meta?.draft !== false;
  if (draft && !includeDrafts) return [];
  // Older drafts could hold extra versions of the text. Never drop them silently.
  for (const field of ["engineering", "research"])
    if (meta[field]?.trim())
      throw Error(`Move the text under "${field}" into the article`);
  const body = text.parse(match[2]);
  const headings: MarkdownHeading[] = [];
  const html = markdown.render(body, { images, id, headings, used: new Set() });
  const minutes = readingMinutes(body);
  return [story(id, meta, { html, headings, minutes }, images)];
}
export type Story = ReturnType<typeof story>;

// A custom Astro page names its own sections, such as <h2 id="signal">Signal</h2>.
const sectionTitles = (source: string): MarkdownHeading[] =>
  Array.from(
    source.matchAll(/<h2\b[^>]*\bid="([^"{}]+)"[^>]*>([\s\S]*?)<\/h2>/g),
    ([, slug, title]) => ({
      depth: 2,
      slug,
      text: title
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    }),
  );

// Only the site's own source tree may supply executable article components.
export function readEssays(root: string, includeDrafts = review) {
  if (!existsSync(root)) return [];
  if (!lstatSync(root).isDirectory()) throw Error("Invalid essay directory");
  return readdirSync(root)
    .filter((id) => !id.startsWith("."))
    .flatMap((id) => {
      const dir = join(root, id);
      if (!slug.test(id) || !lstatSync(dir).isDirectory())
        throw Error("Invalid essay folder: " + id);
      const file = join(dir, "post.yaml");
      if (!lstatSync(file).isFile()) throw Error("Invalid metadata for " + id);
      const meta = parse(readFileSync(file, "utf8"));
      if (meta?.draft !== false && !includeDrafts) return [];
      const files = ["index.mdx", "index.astro"].filter((name) =>
        existsSync(join(dir, name)),
      );
      if (files.length !== 1 || !lstatSync(join(dir, files[0])).isFile())
        throw Error("Expected one index.mdx or index.astro file in " + id);
      const source = readFileSync(join(dir, files[0]), "utf8");
      const body = {
        component: id + "/" + files[0],
        minutes: readingMinutes(source),
        headings: sectionTitles(source),
      };
      return [story(id, meta, body, new Set())];
    });
}

export function catalog(dir: string, essays?: string) {
  const posts = readdirSync(join(dir, "posts"))
    .filter((f) => f.endsWith(".md"))
    .flatMap((file) => {
      try {
        return readPost(file, dir);
      } catch (error) {
        throw Error("Error in " + file + ": " + error);
      }
    });
  const all = essays ? [...posts, ...readEssays(essays)] : posts;
  const ids = new Set<string>();
  for (const item of all) {
    if (ids.has(item.id)) throw Error("Duplicate blog slug: " + item.id);
    ids.add(item.id);
  }
  return all.sort(
    (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
  );
}
export const stories = catalog(
  blogDir,
  process.env.BLOG_DIR ? undefined : resolve("src/content/essays"),
);
export const images = new Set(stories.flatMap((story) => [...story.images]));
