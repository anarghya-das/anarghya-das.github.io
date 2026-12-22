// Optional design studies are generated in the local preview only.
import { join } from "node:path";
import { copyFile } from "node:fs/promises";
import {
  site,
  listener,
  person,
  role,
  affiliation,
  examples,
  researchAreas,
  record,
} from "../src/lib/data.ts";
import { stories } from "../src/lib/posts.ts";
import { escape, link, shortcuts } from "../src/lib/illustrations.js";
import { researchArt } from "./art.js";
import { trialMotion } from "./trial-motion.js";
import { signalStudies } from "./signals.js";
import { botanicalStudy } from "./garden.js";
import { buildConcepts } from "./homepages.js";

const read = (file) => Bun.file(join(process.cwd(), "figures", file)).json();
const out = join(process.cwd(), "out");
const reference = (p) => "/publications/#pub-" + p.id;
const navigation = {
  research: "Research",
  publications: "Publications",
  recognition: "Recognition",
  blog: "Blog",
};
const home = (await Bun.file(join(out, "index.html")).text()).replace(
  "</head>",
  '<meta name="robots" content="noindex"></head>',
);
const signals = await read("ear-eeg.json");
const heights = await read("garden.json");
const motion = trialMotion(signals);
const options = { site, record, signals, escape, link };
const views = {
  art: researchArt({ ...options, works: site.research_art, showChoices: true }),
  thought: researchArt({
    ...options,
    motion,
    works: [{ ...site.sound_of_thought, id: "bloom" }],
  }),
  flight: researchArt({
    ...options,
    motion,
    works: site.flight_studies,
    flock: heights,
  }),
  signals: signalStudies({ ...options, trace: signals.L5 }),
  motion: "",
};
for (const view of ["garden", "individuality"])
  views[view] = botanicalStudy({ ...options, heights, view });
for (const file of ["motion.js", "motion.css", "chapters.css", "chapters.js"])
  await copyFile(join(import.meta.dir, file), join(out, file));
for (const [view, print] of Object.entries(views)) {
  let html = home.replace(
    /<!-- artwork -->[\s\S]*?<!-- \/artwork -->/,
    () => print,
  );
  if (html === home) throw Error("Missing homepage artwork markers");
  if (view === "motion") {
    const details = signalDialog(
      JSON.stringify(signals),
      await read("wavelets.json"),
    );
    html = html
      .replace(
        '<script defer src="/portfolio.js"></script>',
        '<link rel="stylesheet" href="motion.css"><link rel="stylesheet" href="chapters.css"><script defer src="motion.js"></script><script defer src="chapters.js"></script>',
      )
      .replace("</body>", () => details + "</body>");
  }
  await Bun.write(join(out, view + ".html"), html);
}
await copyFile(
  join(import.meta.dir, "../src/styles/scroll.css"),
  join(out, "scroll.css"),
);
await buildConcepts({
  out,
  navigation,
  person,
  role,
  affiliation,
  site,
  listener,
  examples,
  researchAreas,
  home,
  stories,
  shortcuts,
  escape,
  reference,
});
await import("./studies.js");

// The comparison uses the same areas and links as Home, with shorter preview copy.
const comparison = await Bun.file(
  join(import.meta.dir, "research-views.html"),
).text();
await Bun.write(
  join(out, "research-views.html"),
  comparison.replace(/\{\{(\w+)\.(\w+)\}\}/g, (token, key, field) => {
    const view = site.research_views[key];
    const area = researchAreas.find((item) => item.id === view?.area);
    const value = view?.[field] ?? area?.[field];
    if (!area || typeof value !== "string")
      throw Error("Missing comparison text " + token);
    return escape(value);
  }),
);

function signalDialog(data, samples) {
  const signal = site.chapter_signal;
  const signalPaper = record(signal.paper);
  const chapters = Object.fromEntries(
    Object.entries(site.chapter_wavelets).map(([name, entry]) => [
      name,
      { ...entry, href: entry.paper ? reference(record(entry.paper)) : null },
    ]),
  );
  return `<script type="application/json" id="ear-data">${data}</script>
<script type="application/json" id="chapter-data">${JSON.stringify({ chapters, samples }).replaceAll("<", "\\u003c")}</script>
<dialog id="ear-detail" aria-labelledby="ear-heading">
  <form method="dialog"><button aria-label="Close signal details">×</button></form>
  <div class="signal-options" role="group" aria-label="Choose a signal"></div>
  <div class="wavelet-options" role="group" aria-label="Choose a chapter"></div>
  <h2 id="ear-heading"></h2>
  <div class="formula"><p></p><canvas class="function-view" aria-hidden="true"></canvas><div class="equation"></div><a class="paper-source" hidden>EEG compression paper</a><a class="reference" target="_blank" rel="noopener">Method reference</a></div>
  <div class="recording" hidden>
  <p>${escape(signal.description)}</p>
  <canvas class="full-trial" role="img" aria-label="Four preprocessed EEG traces from electrodes L4, L5, L7 and L8. The recording begins one second before sound onset and ends about one and a half seconds after the sound stops."></canvas>
  <p class="credit">Adapted from <a href="papers/${escape(signalPaper.pdf)}#page=4" target="_blank" rel="noopener">${escape(signal.credit)}</a>, <a href="https://doi.org/${escape(signalPaper.doi)}" target="_blank" rel="noopener">Scientific Reports</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)</p>
  <p class="credit">The published curves are recolored and centered on each channel’s median. Scroll through the page to see successive excerpts.</p>
  </div>
</dialog>`;
}
