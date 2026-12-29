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
const topic = z
  .strictObject({
    id,
    title: text,
    // A shorter name for the chip on Home.
    label: text.optional(),
    // Records in projects bring their papers. Name any other paper here.
    projects: z.array(id).default([]),
    papers: z.array(id).default([]),
    // Older IDs that still have links pointing to them.
    formerly: z.array(id).default([]),
    // The blog post that tells more of the story. It is linked once published.
    article: id.optional(),
    // The problem the studies share, then what they found together.
    motivation: words(45),
    story: words(110),
    chart: chart.optional(),
    recording: visual.optional(),
    figure: z.object({ image: id, alt: text, credit }).optional(),
    // App screens in figures/, in the order a person sees them.
    screens: z
      .array(z.object({ image: id, alt: text }))
      .nonempty()
      .optional(),
  })
  .transform((item) => {
    const records = item.projects.map((key) =>
      projectInfo.parse(projects.find((p) => p.id === key)),
    );
    // record() stops the build when a paper is missing or still under review.
    const named = new Set(
      [
        ...item.papers,
        ...records.flatMap((p) => p.related_publications ?? []),
      ].map(record),
    );
    const links = papers.filter(
      (p) => named.has(p) || (p.project && item.projects.includes(p.project)),
    );
    const benchmarks = records.flatMap((p) => p.benchmark ?? []);
    return { ...item, links, benchmarks };
  });
const illustration = z.enum(["brain", "watch", "bridge", "speech"]);
export type Illustration = z.infer<typeof illustration>;
export const researchAreas = z
  .array(
    z.strictObject({
      id,
      title: text,
      illustration,
      // Areas without this appear on Research alone.
      home: visual.extend({ question: text, description: text }).optional(),
      topics: z.array(topic).nonempty(),
    }),
  )
  .nonempty()
  .parse(site.research_areas);
export type ResearchArea = (typeof researchAreas)[number];
export type Topic = ResearchArea["topics"][number];
export const topics = researchAreas.flatMap((area) => area.topics);
export const homeAreas = researchAreas.flatMap(({ home, ...area }) =>
  home ? [{ ...area, ...home }] : [],
);
export type HomeArea = (typeof homeAreas)[number];
for (const { credit } of [
  ...homeAreas,
  ...topics.flatMap((topic) => topic.recording ?? []),
])
  record(credit.paper);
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
    // A disclosure can name the project that produced a topic's paper.
    const topic = topics.find(
      (topic) =>
        topic.projects.includes(item.project) ||
        topic.links.some((paper) => paper.project === item.project),
    );
    if (!topic) throw Error("Missing research topic for " + item.id);
    return { ...item, topic };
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
      topic: topics.find((topic) =>
        topic.projects.includes(item.project?.toLowerCase() ?? ""),
      ),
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
    const topic = topics.find((topic) =>
      topic.projects.includes(grant.project ?? ""),
    );
    if (!topic) throw Error("Missing research topic for grant " + grant.id);
    return { ...grant, topic };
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
