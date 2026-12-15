import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";

export const publisher = (p) =>
  p.publisher || (p.doi && "https://doi.org/" + p.doi);
const tex = (value) => String(value).replace(/[&%_#$]/g, (c) => "\\" + c);
export const fileUrl = (p, kind) =>
  `papers/${p.id}${kind === "poster" ? "-poster" : ""}.pdf`;
export const citationUrl = (p) => `papers/${p.id}.bib`;

export function reference(p) {
  const volume = p.volume && p.volume + (p.issue ? `(${p.issue})` : "");
  const source = [p.venue, volume, p.pages].filter(Boolean).join(", ");
  const title = /[.!?]$/.test(p.title) ? p.title : p.title + ".";
  return [
    `${p.authors} (${p.year}).`,
    title,
    source + ".",
    p.doi ? "https://doi.org/" + p.doi : p.publisher,
  ]
    .filter(Boolean)
    .join(" ");
}

export function bibtex(p) {
  const journal = p.type === "journal";
  const fields = {
    title: "{" + tex(p.title) + "}",
    author: tex(p.authors.split(", ").join(" and ")),
    [journal ? "journal" : "booktitle"]: tex(p.venue),
    year: p.year,
    volume: p.volume,
    number: p.issue,
    pages: p.pages?.replace(/(\d)-(\d)/g, "$1--$2"),
    doi: p.doi,
    url: publisher(p),
    note:
      p.type === "abstract" ? tex(p.note || "Conference abstract") : undefined,
  };
  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([name, v]) => `  ${name} = {${v}}`);
  return `@${journal ? "article" : "inproceedings"}{${p.id},\n${lines.join(",\n")}\n}\n`;
}

export async function writeLibrary(papers, root, out) {
  await mkdir(join(out, "papers"), { recursive: true });
  const ids = new Set();
  for (const p of papers) {
    if (!/^[a-z0-9-]+$/.test(p.id) || ids.has(p.id))
      throw Error("Invalid or duplicate ID: " + p.id);
    ids.add(p.id);
    for (const kind of ["pdf", "poster"]) {
      if (!p[kind]) continue;
      if (basename(p[kind]) !== p[kind])
        throw Error("Expected a filename: " + p[kind]);
      const path = join(root, "papers", p[kind]);
      if ((await readFile(path)).toString("ascii", 0, 5) !== "%PDF-")
        throw Error("Check PDF for " + p.id);
      await copyFile(path, join(out, fileUrl(p, kind)));
    }
    await writeFile(join(out, citationUrl(p)), bibtex(p));
  }
}

export function resourceLinks(p, link) {
  const links = [];
  if (p.pdf)
    links.push(
      link(fileUrl(p, "pdf"), p.type === "abstract" ? "Abstract PDF" : "PDF"),
    );
  if (p.poster) links.push(link(fileUrl(p, "poster"), "Poster"));
  if (publisher(p))
    links.push(link(publisher(p), p.publisher_label || "Publisher"));
  if (p.code) links.push(link(p.code, "Code"));
  return links.join("");
}
