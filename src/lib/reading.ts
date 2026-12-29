// Adults read English nonfiction silently at about 238 words a minute.
// Brysbaert (2019), https://doi.org/10.1016/j.jml.2019.104047
const PACE = 238;

// Counts what a reader sees. Imports, tags, code and link addresses stay out.
export function readingMinutes(source: string) {
  const prose = source
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}|<!--[\s\S]*?-->/g, "")
    .replace(/^ *(`{3,}|~{3,})[\s\S]*?^ *\1.*$/gm, "")
    .replace(/^(import|export)\s.*$/gm, "")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/<[^>]*>/g, " ");
  const words = prose.match(/[\p{L}\p{N}]+(?:[-'’.,][\p{L}\p{N}]+)*/gu) ?? [];
  return Math.max(1, Math.round(words.length / PACE));
}

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Gives each heading a stable address, unique within the page.
export function headingId(prefix: string, text: string, used: Set<string>) {
  const base = prefix + "-" + (slugify(text) || "section");
  let id = base;
  for (let n = 2; used.has(id); n++) id = base + "-" + n;
  used.add(id);
  return id;
}
