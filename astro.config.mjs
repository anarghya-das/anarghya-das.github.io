import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { stories } from "./src/lib/posts.ts";
import sitemap from "@astrojs/sitemap";
import { deployment, canonical } from "./src/lib/urls.ts";

export default defineConfig({
  output: "static",
  markdown: {
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark" },
      defaultColor: false,
    },
  },
  site: deployment.origin,
  base: deployment.pathname,
  outDir:
    process.env.REVIEW_DRAFTS === "1"
      ? "./dist-review"
      : process.env.UB_BUILD
        ? "./dist-ub"
        : "./dist",
  publicDir:
    process.env.REVIEW_DRAFTS === "1" ? "./.review-assets" : "./.assets",
  trailingSlash: "always",
  build: { format: "directory" },
  // Keep drafts out of Vite's import graph, including their scripts and media.
  vite: {
    define: {
      __WEBSITE_DATA_URL__: JSON.stringify(
        new URL("./data/", import.meta.url).href,
      ),
    },
    plugins: [
      {
        name: "portfolio-data-reload",
        apply: "serve",
        // The shared data module reads YAML directly, outside Vite's import graph.
        handleHotUpdate({ file, server }) {
          if (
            !file.startsWith(server.config.root + "/data/") ||
            !file.endsWith(".yaml")
          )
            return;
          server.moduleGraph.invalidateAll();
          server.ws.send({ type: "full-reload" });
          return [];
        },
      },
      {
        name: "essay-components",
        resolveId(id) {
          if (id === "virtual:essays") return "\0virtual:essays";
        },
        load(id) {
          if (id !== "\0virtual:essays") return;
          const entries = stories
            .flatMap((s) => s.levels)
            .flatMap(({ component }) =>
              component
                ? [
                    `"${component}": () => import("/src/content/essays/${component}")`,
                  ]
                : [],
            );
          return "export default {" + entries.join(",") + "}";
        },
      },
    ],
  },
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        item.url = canonical(
          new URL(item.url).pathname.slice(deployment.pathname.length),
        );
        return item;
      },
    }),
  ],
});
