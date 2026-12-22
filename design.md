# Anarghya Das | Portfolio design

The site should feel like a quiet research journal. A visitor should be able to skim a research area, find the evidence behind it and follow a question into a longer explanation. Use generous space, fine rules and expressive serif headings to set the pace. Let the research supply the illustration.

## Visual identity

- On the homepage, show the name once in the introduction and accent the final period. Keep the portrait circular, in full color and separate from the artwork.
- Keep the [AD mark](src/components/HomeMark.astro) at the top left of every page, including articles. It stays visible while scrolling. On Home it links to the top. On other pages it links to Home. Keep the full name in the accessible link label only within the header. On narrow screens the mark and theme toggle share the first row, with navigation below.
- A copper pulse crosses the brain outline and travels along five decorative EEG traces. Twelve samples form the initials AD. Play once on arrival or reload, hold the initials across internal navigation, and replay on hover or keyboard focus. With reduced motion, show the finished mark.
- Use one continuous page surface. Separate entries with a thin rule and whitespace. Reserve outlined pills for actions and rounded panels for things that need a boundary, such as code and the artwork note.
- Keep links descriptive. Use “See how it was created” for the animation and “Explore all research” for the full Research page. Omit trailing arrows.

## Light and Charcoal

[portfolio.css](src/styles/portfolio.css) defines the shared colors. Use the variables below in components. When adding a color, name its purpose and define both values together.

| CSS variable | Light | Charcoal | Purpose |
| --- | --- | --- | --- |
| `--sheet` | `#f9f6ee` | `#201e1c` | Page, sticky header and artwork note |
| `--ink` | `#26231d` | `#f7ebd8` | Headings, body text and primary marks |
| `--soft` | `#655f55` | `#c3b6a6` | Metadata, captions and supporting text |
| `--line` | `#d9d2c6` | `#49423c` | Dividers and control borders |
| `--accent` | `#ae371a` | `#f3a477` | Links, icons, focus, selection and scroll progress |
| `--code-bg` | `#f1ede4` | `#2b2825` | Inline code and code blocks |
| `--story-warm` | `#e99363` | `#ba5636` | Sun, sensor marks and wave accents in blog illustrations |
| `--trace-1` | `#19364a` | `#98bcb5` | L4 and its flock |
| `--trace-2` | `#b33b1c` | `#e28c6a` | L5 and its flock |
| `--trace-3` | `#276171` | `#80b1b0` | L7 and its flock |
| `--trace-4` | `#bf5425` | `#df764e` | L8 and its flock |

Keep copper and peach accents sparse. In *Signals in Flight*, the change to gold marks the sound window. Preserve original colors in photographs and published figures. Give research plates a white backing so printed labels remain legible on Charcoal.

[The theme script](src/lib/theme.js) runs before first paint. First visits use Light on every device. Charcoal is an explicit choice using the sun or moon beside Blog. The choice is stored under `das-portfolio-theme` and synchronized across tabs. Clearing it restores Light. The effective mode lives on `html[data-theme]`.

Use `currentColor` for icons and CSS variables for SVG traces. Canvas layers need to redraw on `themechange`. Preserve the playback position, pause state and random seed. [Astro’s Shiki settings](astro.config.mjs) supply both syntax palettes. Let the shared stylesheet select the active colors.

## Type and spacing

| Role | Treatment |
| --- | --- |
| Name, headings and study titles | Iowan Old Style (`--serif`), regular weight with tight spacing and balanced lines. |
| Affiliation | Iowan Old Style italic. |
| Navigation, summaries and publication records | Source Sans 3 (`--sans`). Use 16 to 20 px for body copy and 17 to 22 px for introductions at the default browser size. Keep line height near 1.5. Set paper titles in medium weight. |
| Article prose | Iowan Old Style, 18 to 24 px with 1.55 line height and a 36em reading measure. |
| Year and short labels | IBM Plex Mono (`--mono`), medium weight, uppercase, 12 to 15 px. Use 0.07em tracking or 0.04em in publication records. |
| Code | IBM Plex Mono, regular weight, 13 to 16 px with 1.65 line height. Long lines scroll inside the block. |

Use the font variables in [portfolio.css](src/styles/portfolio.css) in both themes. Use Iowan Old Style when installed. Fall back to Source Serif 4, then Georgia and the system serif. The build serves the open fonts and their licenses locally. [type.css](src/styles/type.css) defines the available weights and styles.

Use the available CSS width and respect the reader’s zoom. On screen, center the page with a maximum width of `clamp(1024px, 792px + 16vw, 1224px)` and side padding of `clamp(20px, 5vw, 52px)`. Keep the reading column bounded on wide displays. Use the shared body, lead, prose and section sizes in [portfolio.css](src/styles/portfolio.css). They combine rem limits with container width. At 1366 px, aim for 18 px research text, 38 px section headings and 68 px page titles. Keep search inputs at least 1rem. Let navigation and controls wrap when space runs out. Release the sticky header on short screens so it leaves room to read. Test at 320 CSS pixels and with a 200% default font size. Keep print and sharing cards at their original sizes.

The homepage gives 56% of the introduction to text and 44% to the artwork. At 820 px of container width, the five contact links switch to a compact grid. At 550 px, the introduction stacks with the artwork below the text.

## CV and résumés

Keep one CV link in every contact row. Clicking it opens `anarghya_cv.pdf` in a new tab (`target="_blank"`, no `download` attribute) so visitors can read or download it using their browser's PDF viewer.

Use pure white (`#FFFFFF`) for PDF pages. Keep the Light palette for text, icons, links and dividers. Set the name in 36 pt Iowan Old Style, section headings in 17 pt and subheadings in 14 pt. Reserve Iowan Old Style italic for emphasis such as project affiliations and publication venues. Use Source Sans 3 for body text and contact links. Set dates and locations in 8.5 pt IBM Plex Mono and page numbers in 8 pt.

Keep a single reading order. Pair each contact icon with a selectable text link. Omit a document label beside the name. Embed the fonts and check that names, contact details, employers, roles and dates extract as readable text. Keep each résumé within two pages.

## Favicon

Generate `favicon.png` (64 by 64 circular crop), `favicon.ico` (16 and 32 pixel circular crops) and `apple-touch-icon.png` (180 by 180 square crop) from `src/assets/portrait.jpeg` at build time using the same face framing as the homepage avatar. Link them on every page across both GitHub Pages and Buffalo.

## Optional homepage comparison

The local research comparison keeps Lead story, Body map and Quick scan together. Lead story gives hearing the most room. Body map links the ear, scalp and wrist to the three research areas. Quick scan shows results with expandable explanations. Keep the two Sense2Quit poses side by side on phones. The drawings illustrate gestures and sensor locations. Refer to the paper for the exact electrode placement.

## Page patterns

- **Home** opens with the original personal bio beside the artwork. Save questions for the research areas. Describe team research in the collective voice on Home and Research. Keep the five contact links in the introduction. Follow the research areas with the latest post and the contact footer.
- **Research areas on Home** integrate selected publications into each area. Lead with hearing and hyperacusis. Pair the question and finding with the credited electrode setup. Use a pair of linked challenge results for neural decoding and an interactive comparison of published smartwatch traces for wearable health. Plot both gestures on the same scale, distinguish them by stroke pattern and color, and credit the source. Stack the illustration below the text at 39rem. Keep each paper’s venue, title, authors, PDF, code when available and citation together. Link to Research from each area and to the archive from the section heading. Keep both the research and selected bookmarks.
- **Research** has three main sections. Use a copper rule for Research areas, Grants and Invention disclosures. Keep area names and order consistent with Home. Keep existing study bookmarks. Give each study a question, methods and findings with links to supporting papers. Keep competition results separate from paper citations. Link to the ear-EEG replay for an example recording. Leave the MindVoice abstract figure off all pages and previews.
- **Grants** separates funded work from submitted proposals. Show roles when recorded. Pair research grants in two columns, stacked below 630 px. Link each grant and its study in both directions. List conference travel separately below, newest first within each group.
- **Invention disclosures** lists the university submission status, year, disclosure number and inventors. Reserve patent numbers for documented patents.
- **Publications** uses one unboxed row per paper, separated by fine rules. Set the full venue in copper Source Sans 3 on the left and the year in copper IBM Plex Mono on the right. Follow with the linked serif title, a muted author line with Anarghya Das in bold copper, and understated PDF and Publisher links where available. Show manuscripts under review first in the archive, newest first. Use an initially expanded “Manuscripts Under Review” disclosure with a copper chevron above a fixed “Published Works” section. Count matching records in each heading and hide empty groups. Keep submissions in their usual category filters and omit citation controls. Leave other rows icon-free. Keep awards, filters, Copy reference and Copy BibTeX in the archive. Show selectable text if clipboard access fails. Publications, Recognition and Research include Get in touch.
- **Recognition** uses the same rows and search controls as Publications. Show the category on the left and the year on the right above each serif title. Keep descriptions muted and links below the description. List entries newest first. Let readers filter by Awards or Honors and search within the results. Link to Grants from the heading and forward previous grant bookmarks to Research.
- **Blog** uses an [illustrated feature](src/components/Teaser.astro). Home shows only the latest post and a “View all” link. The Blog page lists all published posts. Pair each headline and summary with a static illustration on the right, stacked above the text on small screens. Use a single copper category label from the post’s `topic` field, a serif headline, a short summary and a quiet date beside the reading links. The headline, text and artwork open the article. Retain direct links to every available level on multilevel posts. The [illustrations](src/components/StoryArt.astro) are decorative drawings. They contain no recordings. An uploaded cover takes precedence. New posts without custom artwork use a wave illustration. Each article has its own URL. Use Everyday, Engineering and Research levels when each adds a distinct explanation. [Sharing controls](src/components/Share.astro) preserve the selected level. The blog and article footers contain only Home.

The [book-cover study](designs/blog-covers.css) is reserved for a future homepage featuring multiple posts. Run `bun run preview:concepts` to generate `out/blog-covers.html#book-covers` from up to three recent posts. It stays out of both production builds.

## Link previews

The [card generator](scripts/cards.mjs) renders text separately from the browser. Apply typography and palette changes there too. Use the same font roles as the site and verify the actual fonts available on the build host. Use the documented fallback when a preferred face is unavailable.

[Social cards](scripts/cards.mjs) are 1200 by 630 pixels and use the light palette. Home, Research, Publications, Recognition and the Blog index share the full-height portrait. Keep the name on two lines and use the tagline from the website data.

Each article shows its own topic, headline and authors. With a cover, keep the subject near the center for the 490 by 630 crop on the right. Without a cover, give the headline the full width, add the publication date and draw a copper wavelet beside the byline. Its shape comes from the article slug and is decorative.

## Motion and interaction

The sticky header’s bottom rule doubles as a [reading progress indicator](src/styles/scroll.css). Keep smaller transitions brief and use motion to explain a change. Respect reduced motion, expose playback controls and stop drawing while the artwork is offscreen.

Use native page navigation without a crossfade. The destination replaces the previous page directly, including links to a specific study or publication. A reader changing explanation levels gets a short reveal. Leave normal links, scrolling and hash navigation intact. The ear traces a pulse, the brain activates branching connections and the watch scrolls a pulse. Play once when each icon enters view and replay on hover or keyboard focus. Skip these effects when the reader requests reduced motion.

The [homepage artwork](designs/art.js) and [article replay](src/content/essays/one-listener/Replay.astro) share one renderer. Four measured traces guide the flocks. The profile, wingbeats, colors and depth are artistic choices. While playing, larger birds respond more to mouse movement. Keep the face still. Disable parallax when paused or when reduced motion is on. The artwork note and the replay’s trace labels let readers follow one flock without moving the clock. The replay reports variation for the selected channel and defaults to L8 when all are visible.

The [phase mixer](src/components/PhaseMixer.astro) shows two ideal inputs and their sum. Keep the same amplitude scale in the static SVG and the interactive 2D view. The 3D view uses Three.js projection math and a canvas. Depth repeats the sum for illustration. The front edge carries the signal. Start still, preserve the phase across view and theme changes, and stop playback offscreen. Keep the renderer out of unrelated pages.

When introducing another data-driven visual, explain what was measured, what was drawn and how the reader can explore it.

## Before merging a visual change

- Unless explicitly scoped, apply the change wherever the affected element appears. Check component styles, SVG and canvas labels, print styles, downloads and generated images as well as the shared CSS.
- Regenerate and inspect the profile card and every article card. Check fonts, wrapping and clipping at 1200 by 630. Confirm each page's `og:image` points to the intended card.
- Check both modes at phone, tablet and desktop widths. Include a 320 px viewport. Keep the header usable and wide code or tables within the article.
- Navigate by keyboard. Keep the 2 px focus outline, label icon buttons and pair color changes with a visible or programmatic state.
- Switch themes during playback and while paused. Check the trace colors, information panel, code blocks and saved preference after reload.
- Test reduced motion and confirm the article still reads in order with JavaScript disabled.
- Run `bun run check`, `bun test scripts/*.test.mjs`, and `bun run build:sites`. See the [project README](README.md) for preview instructions.

After publishing, fetch the pages, downloads and preview images from GitHub Pages and Buffalo separately. Check the response bodies against the release. An HTTP 200 response with an empty body fails verification.
