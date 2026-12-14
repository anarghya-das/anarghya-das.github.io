// Optional full-page studies. All biography, evidence and links come from the site build.
import { join } from "node:path";

export async function buildConcepts({
  out,
  navigation,
  person,
  role,
  affiliation,
  site,
  examples,
  featured,
  papers,
  stories,
  shortcuts,
  escape: e,
  reference,
  postPath,
}) {
  const name = e(person.name);
  const identity = `<div class="identity"><div class="photo"><img src="portrait.jpeg" alt="${name}"></div>
    <div><div class="label">${e(role.title)}</div><div>${e(affiliation)}</div></div></div>`;
  const nav = `<nav aria-label="Main">${Object.entries(navigation)
    .map(([id, title]) => `<a href="${id}.html">${title}</a>`)
    .join("")}</nav>`;
  const brand =
    '<a class="brand" href="index.html" aria-label="Original homepage"><span>@</span>das</a>';
  const publication = (p) =>
    `<a class="entry" href="${reference(p)}"><span class="label">${e(p.venue_short)}, ${p.year}</span><span>${e(p.title)}</span></a>`;
  const writing = stories
    .map(
      (s) =>
        `<a class="entry" href="${postPath(s)}"><span class="label">${e(s.topic)}</span><span>${e(s.title)}</span></a>`,
    )
    .join("");
  const awards = site.recognition
    .map(
      (r) =>
        `<a class="award" href="${reference({ id: r.paper })}">${e(r.label)}</a>`,
    )
    .join("");
  const projectLinks = featured
    .map(
      ({ id, project }) =>
        `<a href="research.html#${id}">${e(project.short_title)}</a>`,
    )
    .join("");
  const proof = ({
    paper,
    finding,
    limit,
  }) => `<p>${e(finding)}</p><p class="limit">${e(limit)}</p>
    <a class="source" href="${reference(paper)}">Read the paper (${e(paper.venue_short)}, ${paper.year})</a>`;
  const footer = `<footer><div id="contact"><h2>Get in touch</h2>
    <p>${e(site.contact)}</p>${shortcuts}</div><a href="#top">Back to top</a></footer>`;
  const studies = `<div class="section-title"><h2>Recent publications</h2><a href="publications.html">View all (${papers.length})</a></div>${papers.slice(0, 3).map(publication).join("")}`;
  const blog = `<div class="section-title"><h2>Blog</h2><a href="blog.html">All posts</a></div>${writing}`;
  const art = (dark) => `<div class="drawing">
    <canvas width="1000" height="${dark ? 330 : 850}" aria-hidden="true"></canvas>
    <div class="caption"><button class="playback" type="button">Pause</button>
      <button aria-expanded="false" aria-controls="note" class="about" aria-label="About the illustration">i</button></div>
    <p hidden id="note">${dark ? "These simulated traces overlap. Which patterns would a model rely on if one trace disappeared?" : "Many fine lines form a single surface. Following one line through the folds echoes the search for what shaped a prediction."}</p>
  </div>`;
  const folio = `<header>${brand}${nav}</header>
    <main>
      <div class="masthead"><h1>${name}<span>.</span></h1>${identity}</div>
      <section class="cover"><div><div class="label">Neural sensing &amp; interpretable AI</div><p>${e(site.intro)}</p>${shortcuts}</div>${art(false)}</section>
      <section class="questions">
        <div class="section-title"><h2>What explains a <em>result?</em></h2><a href="research.html">All research</a></div>
        ${examples.map((item, i) => `<details ${i === 0 ? "open" : ""}><summary><span class="label"><b>0${i + 1}</b> ${e(item.topic)}</span><span>${e(item.question)}</span></summary><div class="answer">${proof(item)}</div></details>`).join("")}
        <div class="projects"><span class="label">Applications</span>${projectLinks}</div>
      </section>
      <section>${studies}</section>
      <div class="columns"><section>${blog}</section><section><div class="section-title"><h2>Recognition</h2><a href="recognition.html">All honors</a></div>${awards}</section></div>
    </main>${footer}`;
  const trace = `<header>${brand}${nav}</header>
    <div class="layout"><aside><h1>${name}</h1>${identity}<p>${e(site.intro)}</p>${shortcuts}
      <div class="projects"><div class="label">Applications</div>${projectLinks}</div></aside>
    <main><section class="explorer">
      <div class="label">Neural sensing &amp; interpretable AI</div>
      <h2>What did the model <em>learn?</em></h2>${art(true)}
      <div class="choices" role="group" aria-label="Explore research questions">${examples.map((item, i) => `<button aria-pressed="${i === 1}" aria-controls="example-${i}">${e(item.topic)}</button>`).join("")}</div>
      ${examples.map((item, i) => `<div class="example" id="example-${i}" ${i === 1 ? "" : "hidden"}><h3>${e(item.question)}</h3>${proof(item)}</div>`).join("")}
    </section>
    <section>${studies}</section><section>${blog}</section>
    <section><div class="section-title"><h2>Recognition</h2><a href="recognition.html">All honors</a></div>${awards}</section>
    ${footer}</main></div>`;
  for (const [id, content] of Object.entries({ folio, trace })) {
    const other = id === "folio" ? "Trace" : "Folio";
    await Bun.write(
      join(out, id + ".html"),
      `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} | ${id === "folio" ? "Folio" : "Trace"}</title>
<link rel="icon" type="image/png" sizes="64x64" href="favicon.png">
<meta name="robots" content="noindex"><link rel="stylesheet" href="concepts.css"><script defer src="concepts.js"></script><link rel="stylesheet" href="scroll.css"><script defer src="scroll.js"></script></head>
<body id="top"><div class="concept ${id}"><div class="wrap">${content}
<div class="compare"><span>Compare designs</span><a href="index.html">One Listener</a><a href="${other.toLowerCase()}.html">${other}</a></div>
</div></div></body></html>`,
    );
  }
  for (const asset of ["concepts.css", "concepts.js"])
    await Bun.write(join(out, asset), Bun.file(join(import.meta.dir, asset)));
}
