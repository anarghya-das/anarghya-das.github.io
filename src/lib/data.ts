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
const projects = [...data("engineering"), ...data("projects")];
const projectInfo = z.object({
  short_title: text,
  technologies: z.array(text),
  description: text,
  related_publications: z.array(text).optional(),
  benchmark: z.object({ event: text, url: z.url() }).optional(),
});
const study = z
  .object({
    project: id,
    title: text.optional(),
    goal: text,
    contribution: text.optional(),
    result: text.optional(),
    role: text.optional(),
    stage: text.optional(),
    partners: z.array(z.object({ name: text, place: text })).optional(),
    figure: z
      .object({ paper: id, alt: text, caption: text, credit: text })
      .optional(),
  })
  .transform((item) => {
    const project = projectInfo.parse(
      projects.find((p) => p.id === item.project),
    );
    const id = item.project.replace(/-engineering$/, "");
    const links = papers.filter(
      (p) => p.project === id || project.related_publications?.includes(p.id),
    );
    // Lead with the figure source or the first paper chosen for the project.
    const primary = item.figure?.paper ?? project.related_publications?.[0];
    if (primary) {
      const index = links.findIndex((paper) => paper.id === primary);
      if (index < 0) throw Error("Missing primary publication for " + id);
      links.unshift(...links.splice(index, 1));
    }
    return {
      ...item,
      id,
      title: item.title ?? project.short_title,
      project,
      links,
    };
  });
const illustration = z.enum(["brain", "watch", "person", "bridge"]);
export type Illustration = z.infer<typeof illustration>;
const work = z.object({
  paper: id.optional(),
  project: id,
  finding: text,
  chart: z
    .object({
      title: text,
      bars: z
        .array(z.object({ label: text, score: z.number().min(0).max(100) }))
        .nonempty(),
      note: text.optional(),
    })
    .optional(),
});
export const researchAreas = z
  .array(
    z.object({
      id,
      title: text,
      illustration,
      question: text,
      description: text,
      work,
      studies: z.array(study).nonempty(),
    }),
  )
  .nonempty()
  .parse(site.research_areas)
  .map((area) => {
    const study = area.studies.find((study) => study.id === area.work.project);
    if (!study)
      throw Error("Add " + area.work.project + " to the studies in " + area.id);
    const paper = area.work.paper ? record(area.work.paper) : undefined;
    const benchmark = paper ? undefined : study.project.benchmark;
    if (!paper && !benchmark)
      throw Error("Add a paper or a benchmark for " + study.id);
    if (!area.work.chart && (!paper || study.figure?.paper !== paper.id))
      throw Error("Add a chart or a figure from the paper for " + study.id);
    return { ...area, work: { ...area.work, study, paper, benchmark } };
  });
export type ResearchArea = (typeof researchAreas)[number];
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
