import rss from "@astrojs/rss";
import { canonical } from "../lib/urls";
import { person } from "../lib/data";
import { stories } from "../lib/posts";

export function GET() {
  return rss({
    title: person.name + " | Blog",
    description:
      "Wearable sensing, brain signals and interpretable machine learning.",
    site: canonical(),
    items: stories.map((s) => ({
      title: s.title,
      description: s.summary,
      pubDate: new Date(s.date),
      link: canonical("blog/" + s.id + "/"),
      categories: [s.topic],
    })),
  });
}
