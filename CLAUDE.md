# Anarghya Das | Website

## Decisions to preserve

- Apply design changes everywhere by default unless the request explicitly limits their scope. A single example does not narrow the request. Check shared styles, local overrides, artwork, both themes, every page and article, downloads and all generated link previews. Update [design.md](design.md) and follow its verification checklist. Report any gaps.
- This is one portfolio for two addresses. Keep GitHub Pages and the Buffalo mirror aligned on every website update. Build both from the same revision. GitHub Pages is the primary search and sharing address. Buffalo has a path prefix and an existing CV bookmark that must keep working.
- The audience includes industry R&D teams. Lead with EEG decoding and large brain models, wearable sensing and work that moves from lab to clinic. Use hearing and speech as examples. Keep measured results separate from proposed clinical uses.
- Use the warm light palette on first visit, even on a dark device. Honor an explicit Charcoal choice across visits. Keep the color portrait and Signals in Flight artwork separate. The artwork represents published signals and artistic choices. Never include raw participant data.
- Follow [design.md](design.md) for visual changes. Avoid decorative arrows and centered dots in copy. Keep Recognition separate from Research. Keep the blog and its articles free of the contact footer.
- Social previews use the portrait for site pages. Articles use their own cover or a headline and a small decorative wavelet. No cover upload is required.

## Publishing boundaries

- This repository is public and must build on its own. When it is checked out inside the portfolio workspace, change professional records in the parent YAML and run the parent's sync script. A direct edit to exported data here can disappear at the next sync. Record the updated website commit in the parent after a release.
- Pages CMS is a separate private drafting space. Import only reviewed posts and referenced media. Draft flags cannot make files private in Git history. Keep private instructions, credentials and unpublished work out of this repository.
- Use Bun 1.4.4 and Node 24. Run `bun run check`, `bun test scripts/*.test.mjs` and `bun run build:sites` before release. See [README.md](README.md) for the publishing workflow. Distinguish a successful build from a verified deployment at each address.

## Formatting

- Format website code with Prettier and `prettier-plugin-astro`. Run `bun run format` before finishing code changes and `bun run format:check` to verify them. The commands cover Astro, JavaScript, TypeScript, CSS and JSON, but not prose or YAML data.
- Existing code often uses single quotes, omits semicolons and compresses expressions and markup onto fewer lines. Prettier uses double quotes, semicolons, spaces around operators, trailing commas and consistent wrapping and indentation. The Astro plugin applies that formatting to both frontmatter and Astro markup. Formatting must not change behavior or editorial content.

## Astro practices

- Keep Astro application code, styles, browser scripts, assets and editorial content under `src/`. Keep build/editorial tooling under `scripts/`. Root-level `data/`, `figures/`, `papers/` and `downloads/` are shared portfolio inputs used by the parent repository; do not move or duplicate them without updating that integration.
- Keep optional standalone design studies in `designs/`. Generated deployment assets belong only in the configured ignored public directory, never mixed with source files.
- Prefer Astro components and server-rendered HTML. Add client-side JavaScript only for interaction that needs it, and keep it small. Respect reduced-motion settings and avoid shipping browser code for build-time work.
- Use Astro's `Image` from `astro:assets` for local or public raster images. Use `Picture` when multiple output formats or art direction are useful. Supply meaningful alt text, preserve intrinsic dimensions, and set responsive widths and `sizes` when an image needs multiple resolutions. Lazy-load below-the-fold images; prioritize only genuine above-the-fold LCP images.
- Dynamic uploads generated into the configured public directory may use `Image` with their root-relative public URL and dimensions read from the validated source file. Do not hardcode the Buffalo prefix or host. Native `<img>` markup is only acceptable for HTML emitted by Markdown or external content that Astro cannot compile into a component; keep alt text and lazy loading there, and explain any exception.
- Keep strict TypeScript enabled. Give callbacks and data boundaries real types, validate external YAML/content with the existing Zod schemas, and surface invalid data with actionable errors instead of `any`, silent defaults or broad catches.
- Reuse shared URL, content, and layout helpers. Keep public professional records in their YAML source, respect the parent export boundary, and do not duplicate data in page templates.
- Before finishing, run `bun run format:check`, `bun run check`, `bun test scripts/*.test.mjs` and `bun run build:sites`. Check image output and links in both base paths when changing assets or URL generation.
