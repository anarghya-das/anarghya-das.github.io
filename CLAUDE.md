# Anarghya Das | Website

## Decisions to preserve

- Apply design changes everywhere by default unless the request explicitly limits their scope. A single example does not narrow the request. Check shared styles, local overrides, artwork, both themes, every page and article, downloads and all generated link previews. Update [design.md](design.md) and follow its verification checklist. Report any gaps.
- This is one portfolio for two addresses. Keep GitHub Pages and the Buffalo mirror aligned on every website update. Build both from the same revision. GitHub Pages is the primary search and sharing address. Buffalo has a path prefix and an existing CV bookmark that must keep working.
- The audience includes industry R&D teams. Lead with wearable sensing and interpretable AI. Hearing and speech are examples. Keep measured results separate from proposed clinical uses.
- Use the warm light palette on first visit, even on a dark device. Honor an explicit Charcoal choice across visits. Keep the color portrait and One Listener artwork separate. The artwork represents published signals and artistic choices. Never include raw participant data.
- Follow [design.md](design.md) for visual changes. Avoid decorative arrows and centered dots in copy. Keep Recognition separate from Research. Keep the blog and its articles free of the contact footer.
- Social previews use the portrait for site pages. Articles use their own cover or a headline and a small decorative wavelet. No cover upload is required.

## Publishing boundaries

- This repository is public and must build on its own. When it is checked out inside the portfolio workspace, change professional records in the parent YAML and run the parent's sync script. A direct edit to exported data here can disappear at the next sync. Record the updated website commit in the parent after a release.
- Pages CMS is a separate private drafting space. Import only reviewed posts and referenced media. Draft flags cannot make files private in Git history. Keep private instructions, credentials and unpublished work out of this repository.
- Use Node 24. Run `npm run check`, `npm test` and `npm run build:sites` before release. See [README.md](README.md) for the publishing workflow. Distinguish a successful build from a verified deployment at each address.

## Formatting

- Format website code with Prettier and `prettier-plugin-astro`. Run `npm run format` before finishing code changes and `npm run format:check` to verify them. The commands cover Astro, JavaScript, TypeScript, CSS and JSON, but not prose or YAML data.
- Existing code often uses single quotes, omits semicolons and compresses expressions and markup onto fewer lines. Prettier uses double quotes, semicolons, spaces around operators, trailing commas and consistent wrapping and indentation. The Astro plugin applies that formatting to both frontmatter and Astro markup. Formatting must not change behavior or editorial content.
