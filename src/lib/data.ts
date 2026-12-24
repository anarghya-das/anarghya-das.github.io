import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { z } from "zod";

const text = z.string().trim().min(1);
const id = text.regex(/^[a-z0-9-]+$/);
// Astro relocates this module during prerendering. Direct scripts run from src/lib.
declare const __WEBSITE_DATA_URL__: string;
const dataDir =
  typeof __WEBSITE_DATA_URL__ === "undefined"
    ? new URL("../../data/", import.meta.url)
    : __WEBSITE_DATA_URL__;
const data = (name: string) =>
  parse(readFileSync(new URL(name + ".yaml", dataDir), "utf8"));
const contact = z.object({
  name: text,
  email_academic: z.email(),
  github: z.url(),
  linkedin: z.url(),
  google_scholar: z.url(),
  orcid: z.url().optional(),
});
export const person = contact.parse(data("contact"));
export const role = z
  .object({ title: text, institution: text })
  .parse(
    data("appointments").find(
      (a: { status: string }) => a.status === "current",
    ),
  );
export const affiliation = role.institution.split(" (")[0];
export const site = data("website");
export const listener = site.flight_studies.find(
  (work: { id: string }) => work.id === "listener",
);
const distinctions = z
  .array(
    z.object({
      id,
      title: text,
      category: z.enum(["Award", "Grant", "Travel grant", "Honor"]),
      year: z.number().int(),
      description: text,
      video: z.url().optional(),
      project: id.optional(),
    }),
  )
  .parse(data("awards"))
  .sort((a, b) => b.year - a.year);
export const awards = distinctions.filter(
  (item) => item.category === "Award" || item.category === "Honor",
);
const publication = z.looseObject({
  id,
  title: text,
  venue: text,
  venue_short: text.optional(),
  type: text,
  authors: text,
  year: z.number().int(),
  date: text.optional(),
  status: text,
  project: text.optional(),
  tags: z.array(text).optional(),
  first_author: z.boolean().default(false),
  corresponding_author: z.boolean().optional(),
  extended_by: id.optional(),
  award: text.optional(),
  doi: text.optional(),
  publisher: z.url().optional(),
  code: z.url().optional(),
  pdf: text.optional(),
  poster: text.optional(),
});
export type Paper = z.infer<typeof publication>;
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
const order = (p: Pick<Paper, "year" | "date">) =>
  12 * p.year + months.indexOf(p.date?.split(" ")[0] || "");
export const submissions = z
  .array(publication.extend({ status: z.literal("submitted") }))
  .parse(data("submissions"))
  .sort((a, b) => order(b) - order(a));
export const papers = z
  .array(publication)
  .parse(
    data("publications").filter((p: { status: string }) =>
      ["accepted", "published"].includes(p.status),
    ),
  )
  .sort((a, b) => order(b) - order(a));
export function record(key: string) {
  const paper = papers.find((p) => p.id === key);
  if (!paper) throw Error("Unknown published work: " + key);
  return paper;
}
const projects: { id: string }[] = data("projects");
const projectInfo = z.object({
  short_title: text,
  related_publications: z.array(text).optional(),
  benchmark: z.object({ event: text, url: z.url() }).optional(),
});
// The paper and panel behind a figure. The footer credits them together.
const credit = z.object({ paper: id, panel: text });
export type Credit = z.infer<typeof credit>;
// Short enough to read at a glance on Research.
const words = (most: number) =>
  text.refine((value) => value.trim().split(/\s+/).length <= most, {
    message: `Use ${most} words at most`,
  });
const chart = z.object({
  title: text,
  bars: z
    .array(z.object({ label: text, score: z.number().min(0).max(100) }))
    .nonempty(),
  credit: credit.optional(),
});
export type Chart = z.infer<typeof chart>;
// An interactive figure with the paper behind it.
const visual = z.object({
  visual: z.enum([
    "ear-listening",
    "ear-signals",
    "wrist-motion",
    "rehab-object",
  ]),
  credit,
});
export type Visual = z.infer<typeof visual>;
const study = z
  .object({
    // A record in projects. Without one, name the study here.
    project: id.optional(),
    id: id.optional(),
    papers: z.array(id).default([]),
    title: text.optional(),
    // An older ID that still has links pointing to it.
    formerly: id.optional(),
    goal: text,
    finding: words(60),
    why_it_matters: words(40),
    chart: chart.optional(),
    recording: visual.optional(),
    figure: z
      .object({
        alt: text,
        credit: credit.optional(),
      })
      .optional(),
    // App screens in figures/, in the order a person sees them.
    screens: z
      .array(z.object({ image: id, alt: text }))
      .nonempty()
      .optional(),
  })
  .transform((item) => {
    const project = item.project
      ? projectInfo.parse(projects.find((p) => p.id === item.project))
      : undefined;
    const id = item.id ?? item.project;
    const title = item.title ?? project?.short_title;
    if (!id || !title)
      throw Error("Add a project, or an ID and a title, to " + item.goal);
    const related = [...item.papers, ...(project?.related_publications ?? [])];
    const links = [...papers, ...submissions].filter(
      (p) =>
        related.includes(p.id) ||
        (project && p.status !== "submitted" && p.project === id),
    );
    // Lead with the figure source or the first paper chosen for the study.
    const primary = item.figure?.credit?.paper ?? related[0];
    if (primary) {
      const index = links.findIndex((paper) => paper.id === primary);
      if (index < 0) throw Error("Missing primary publication for " + id);
      links.unshift(...links.splice(index, 1));
    }
    return { ...item, id, title, project, links };
  });
const illustration = z.enum(["brain", "watch", "bridge", "speech"]);
export type Illustration = z.infer<typeof illustration>;
// A chip on Home opens a study on Research or a paper on Publications.
const selection = z.union([
  z.strictObject({ study: id, label: text, year: z.number().int() }),
  z.strictObject({ paper: id, label: text }),
]);
// A study waits off the site while every paper behind it is under review.
const waiting = ({ links }: z.infer<typeof study>) =>
  links.length > 0 && links.every((paper) => paper.status === "submitted");
export const researchAreas = z
  .array(
    z.object({
      id,
      title: text,
      illustration,
      question: text,
      description: text,
      // Leads the area on Research with a picture. The other studies are rows.
      highlight: id.optional(),
      // Areas without this appear on Research alone.
      home: visual
        .extend({ result: text, selected: z.array(selection).nonempty() })
        .optional(),
      studies: z
        .array(study)
        .transform((items) => items.filter((item) => !waiting(item))),
    }),
  )
  .nonempty()
  .parse(site.research_areas);
for (const { id, highlight, studies } of researchAreas) {
  if (highlight && !studies.some((study) => study.id === highlight))
    throw Error("Add " + highlight + " to the studies in " + id);
  // An accepted paper brings its study back. The text then needs a finding.
  for (const study of studies)
    if (/under review/i.test(study.finding))
      throw Error("Write the finding for " + study.id);
}
const anchors = new Set(
  researchAreas.flatMap((area) => area.studies.map((study) => study.id)),
);
export const homeAreas = researchAreas.flatMap(({ home, ...area }) => {
  if (!home) return [];
  const selected = home.selected.map((item) => {
    if ("paper" in item) {
      const { year } = record(item.paper);
      return { ...item, year, href: "publications/#pub-" + item.paper };
    }
    if (!anchors.has(item.study))
      throw Error("Add " + item.study + " to the studies on Research");
    return { ...item, href: "research/#" + item.study };
  });
  return { ...area, ...home, selected };
});
export type HomeArea = (typeof homeAreas)[number];
for (const { credit } of [
  ...homeAreas,
  ...researchAreas.flatMap((area) =>
    area.studies.flatMap((study) => study.recording ?? []),
  ),
])
  record(credit.paper);
export type ResearchArea = (typeof researchAreas)[number];
export type Study = ResearchArea["studies"][number];
export const featured = researchAreas.flatMap((area) => area.studies);
export const inventions = z
  .array(
    z.object({
      id: text,
      title: text,
      inventors: text,
      year: z.number().int(),
      project: text,
    }),
  )
  .parse(data("disclosures"))
  .map((item) => {
    // A disclosure can name the project that produced a study's paper.
    const study = featured.find(
      (study) =>
        study.id === item.project ||
        study.links.some((paper) => paper.project === item.project),
    );
    if (!study) throw Error("Missing research project for " + item.id);
    return { ...item, study };
  });
export const media = z
  .array(
    z.object({
      title: text,
      outlet: text,
      date: text.regex(
        new RegExp(`^(${months.join("|")}) \\d{4}$`),
        "Use a full month and year, such as July 2026",
      ),
      url: z.url(),
      project: text.optional(),
      summary: text,
      quote: z.object({ text, speaker: text }).optional(),
    }),
  )
  .parse(data("media"))
  .map((item) => {
    const [month, year] = item.date.split(" ");
    return {
      ...item,
      year: Number(year),
      datetime: year + "-" + String(months.indexOf(month) + 1).padStart(2, "0"),
      // Some coverage predates the projects shown on Research.
      study: featured.find((study) => study.id === item.project?.toLowerCase()),
    };
  })
  .sort((a, b) => order(b) - order(a));
export const highlights = z
  .array(
    z.object({
      award: id,
      paper: id,
      label: text,
      detail: text.optional(),
    }),
  )
  .parse(site.recognition)
  .map((item) => {
    const award = awards.find((a) => a.id === item.award);
    if (!award) throw Error("Unknown award: " + item.award);
    return { ...item, award, paper: record(item.paper) };
  });
export const projectGrants = distinctions
  .filter((item) => item.category === "Grant")
  .map((grant) => {
    const study = featured.find((study) => study.id === grant.project);
    if (!study) throw Error("Missing research project for grant " + grant.id);
    return { ...grant, study };
  });
export const examples = z
  .array(
    z.object({
      paper: id,
      topic: text,
      question: text,
      finding: text,
      limit: text,
    }),
  )
  .parse(site.interpretation)
  .map((item) => ({ ...item, paper: record(item.paper) }));
