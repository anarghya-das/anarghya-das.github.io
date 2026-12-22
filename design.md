# Anarghya Das | Portfolio design

The site should feel like a quiet research journal. A visitor should be able to skim a project, find the evidence behind it and follow a question into a longer explanation. Use generous space, fine rules and expressive serif headings to set the pace. Let the research supply the illustration.

## Visual identity

- On the homepage, show the name once in the introduction and accent the final period. Keep the portrait circular, in full color and separate from the artwork.
- Keep the [AD mark](src/components/HomeMark.astro) at the top left of every page, including articles. It stays visible while scrolling. On Home it links to the top. On other pages it links to Home. Keep the full name in the accessible link label only within the header. On narrow screens the mark and theme toggle share the first row, with navigation below.
- A copper pulse crosses the brain outline and travels along five decorative EEG traces. Twelve samples form the initials AD. Play once on arrival or reload, hold the initials across internal navigation, and replay on hover or keyboard focus. With reduced motion, show the finished mark.
- Use one continuous page surface. Separate entries with whitespace and the two lines in [Lines, links and controls](#lines-links-and-controls). Reserve rounded panels for things that need a boundary, such as code and the artwork note.
- Keep links descriptive. Use “See how it was created” for the animation and “Explore research” for the project list. Omit trailing arrows.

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
| Name, headings and project titles | Iowan Old Style (`--serif`), regular weight with tight spacing and balanced lines. |
| Affiliation | Iowan Old Style italic. |
| Navigation, summaries and publication records | Source Sans 3 (`--sans`). Use 16 to 20 px for body copy and 17 to 22 px for introductions at the default browser size. Keep line height near 1.5. Set paper titles in medium weight. |
| Article prose | Iowan Old Style, 18 to 24 px with 1.55 line height and a 36em reading measure. |
| Year and short labels | IBM Plex Mono (`--mono`), medium weight, uppercase, 12 to 15 px. Use 0.07em tracking or 0.04em in publication records. Give a label its own line or the far end of a row. |
| Fact labels, such as My role | Source Sans 3, semibold, in `--ink`, above muted text of the same size. |
| Labels that lead a row | Source Sans 3 in sentence case and `--soft`, at the size of the links or buttons that follow. Use it for On this page and Share. |
| Code | IBM Plex Mono, regular weight, 13 to 16 px with 1.65 line height. Long lines scroll inside the block. |

Use the font variables in [portfolio.css](src/styles/portfolio.css) in both themes. Use Iowan Old Style when installed. Fall back to Source Serif 4, then Georgia and the system serif. The build serves the open fonts and their licenses locally. [type.css](src/styles/type.css) defines the available weights and styles.

Use the available CSS width and respect the reader’s zoom. On screen, center the page with a maximum width of `clamp(1024px, 792px + 16vw, 1224px)` and side padding of `clamp(20px, 5vw, 52px)`. Keep the reading column bounded on wide displays. Use the shared body, lead, prose and section sizes in [portfolio.css](src/styles/portfolio.css). They combine rem limits with container width. At 1366 px, aim for 18 px research text, 38 px section headings and 68 px page titles. Keep search inputs at least 1rem. Let navigation and controls wrap when space runs out. Release the sticky header on short screens so it leaves room to read. Test at 320 CSS pixels and with a 200% default font size. Keep print and sharing cards at their original sizes.

The homepage gives 56% of the introduction to text and 44% to the artwork. At 820 px of container width, the five contact links switch to a compact grid. At 550 px, the introduction stacks with the artwork below the text.

## Lines, links and controls

Each mark has one meaning on every page. The values live at the top of [portfolio.css](src/styles/portfolio.css). Use the variables and never write a new border by hand. `bun test scripts/*.test.mjs` fails when a stylesheet does.

| Mark | Meaning | Where |
| --- | --- | --- |
| `--rule-section`, 2 px ink | A new section starts here | Above the title of every `.part` and above Get in touch. The title follows close below. |
| `--rule-item`, 1 px gray | These are separate items of the same kind | Between two entries in a list. Vertical between columns that sit side by side. |
| `--control`, outlined pill | Press this to change what you see or to act | Search field, filters, explanation levels and contact buttons. The selected pill turns copper with a light fill. |
| `--link-line`, copper text or underline | This takes you somewhere | Links in text, records and the On this page row. |

- Draw item lines only between entries. Leave the space under a title, above the first entry, below the last entry and inside an entry free of lines.
- Give every section the same line and the same title size. Weight comes from order, never from a special color.
- Use whitespace for any other grouping. If a new line fits neither meaning, add space.
- Put search and filters directly under the title of the list they change. On Publications they sit above both lists because they change both.
- Start the row of section links with the label On this page, using [Jump](src/components/Jump.astro). Use it on pages whose sections hold different things, currently Research and Recognition.
- Keep underlines copper. A gray underline reads as a divider.
- The header keeps one gray line that fills with copper as the page scrolls. A footer that holds only a Home link uses the same gray line.

## CV and résumés

Keep one CV link in every contact row. Clicking it opens `anarghya_cv.pdf` in a new tab (`target="_blank"`, no `download` attribute) so visitors can read or download it using their browser's PDF viewer.

Use pure white (`#FFFFFF`) for PDF pages. Keep the Light palette for text, icons, links and dividers. Set the name in 36 pt Iowan Old Style, section headings in 17 pt and subheadings in 14 pt. Reserve Iowan Old Style italic for emphasis such as project affiliations and publication venues. Use Source Sans 3 for body text and contact links. Set dates and locations in 9.5 pt Source Sans 3 and page numbers in 9 pt.

Keep a single reading order. Pair each contact icon with a selectable text link. Omit a document label beside the name. Embed the fonts and check that names, contact details, employers, roles and dates extract as readable text. Keep each résumé within two pages.

## Favicon

Generate `favicon.png` (64 by 64 circular crop), `favicon.ico` (16 and 32 pixel circular crops) and `apple-touch-icon.png` (180 by 180 square crop) from `src/assets/portrait.jpeg` at build time using the same face framing as the homepage avatar. Link them on every page across both GitHub Pages and Buffalo.

## Page patterns

- **Home** leads with identity, research interests and Scholar, Email, CV, GitHub and LinkedIn. Follow with Research and the latest post. Link to All projects and All publications beside the Research title. End with the Get in touch text and Back to top. Keep the five contact links only in the introduction on Home. On Research, Publications and Recognition, show them under the contact text. Align the paragraph’s right edge with the LinkedIn button at every screen size.
- **Research on Home** is one section with a row for each area. The left side says why the area matters: a copper icon, a serif title, an open question about the field and two or three plain sentences. Keep results, numbers and project names out of it. The right side shows one piece of work: where it appeared, what we found, a figure or a chart, the paper and its links. Use a paper, or a benchmark with a public leaderboard when the work has no paper. Say when results are provisional. From lab to clinic closes the list because the other areas lead to it. Stack the two sides at 610 px of content width. Edit `research_areas` in the website data.
- **Research** uses the same areas, titles, icons and order as Home. Preserve project anchors when changing display names. Show related publications by default. Give each project a question, an objective, a figure when useful and links to related work. Beside it, list My role, Where it stands and Partners when we know them. Take the role from the paper’s author statement. Name the stage a project has reached, and never a plan that is not public. Distinguish what the study found from what remains uncertain.
- **Inventions** comes before Grants on Research. List each disclosure with its number, year, inventors and project. Call it a disclosure until a patent is filed.
- **Grants** closes Research. Pair research grants in two columns, stacked below 630 px. Link each grant and its project in both directions. Leave conference travel awards to the CV.
- **Publications** uses one unboxed row per paper. Set the full venue in copper Source Sans 3 on the left and the year in copper IBM Plex Mono on the right. Follow with the linked serif title, a muted author line with Anarghya Das in bold copper, and understated PDF and Publisher links where available. Show manuscripts under review first in the archive, newest first. Use an initially expanded “Manuscripts Under Review” disclosure with a copper chevron above a fixed “Published Works” section. Count matching records in each heading and hide empty groups. Keep submissions in their usual category filters and omit citation controls. Leave other rows icon-free. Keep awards, filters, Copy reference and Copy BibTeX in the archive. Show selectable text if clipboard access fails. Publications, Recognition and Research include Get in touch.
- **Recognition** uses the same rows and search controls as Publications. Show the category on the left and the year on the right above each serif title. Keep descriptions muted and links below the description. List entries newest first. Let readers filter by Awards or Honors and search within the results. Link to Awards and honors and In the news from the On this page row. Keep the search and filters inside Awards and honors. Leave Grants to Research, and keep forwarding previous grant bookmarks there.
- **In the news** closes Recognition and reads like a newspaper front page. The newest story leads just below section-title size, with a serif pull quote beside it when the record has one. Earlier stories follow in three columns, stacked below 630 px. Set the outlet in copper Source Sans 3 and every date in copper IBM Plex Mono, like the years on awards and publications. Follow with the linked serif headline, one muted sentence and a link to the project on Research when it appears there. Keep the original headline wording. Use type only, because the outlets own their photographs. Search and filters apply to awards and honors.
- **Blog** uses an [illustrated feature](src/components/Teaser.astro). Home shows only the latest post and a “View all” link. The Blog page lists all published posts. Pair each headline and summary with a static illustration on the right, stacked above the text on small screens. Use a single copper category label from the post’s `topic` field, a serif headline, a short summary and a quiet date beside the reading links. The headline, text and artwork open the article. Retain direct links to every available level on multilevel posts. The [illustrations](src/components/StoryArt.astro) are decorative drawings. They contain no recordings. An uploaded cover takes precedence. New posts without custom artwork use a wave illustration. Each article has its own URL. Use Everyday, Engineering and Research levels when each adds a distinct explanation. [Sharing controls](src/components/Share.astro) preserve the selected level. The blog and article footers contain only Home.

The [book-cover study](designs/blog-covers.css) is reserved for a future homepage featuring multiple posts. Run `bun run preview:concepts` to generate `out/blog-covers.html#book-covers` from up to three recent posts. It stays out of both production builds.

## Link previews

The [card generator](scripts/cards.mjs) renders text separately from the browser. Apply typography and palette changes there too. Use the same font roles as the site and verify the actual fonts available on the build host. Use the documented fallback when a preferred face is unavailable.

[Social cards](scripts/cards.mjs) are 1200 by 630 pixels and use the light palette. Home, Research, Publications, Recognition and the Blog index share the full-height portrait. Keep the name on two lines and use the tagline from the website data.

Each article shows its own topic, headline and authors. With a cover, keep the subject near the center for the 490 by 630 crop on the right. Without a cover, give the headline the full width, add the publication date and draw a copper wavelet beside the byline. Its shape comes from the article slug and is decorative.

## Motion and interaction

The sticky header’s bottom rule doubles as a [reading progress indicator](src/styles/scroll.css). Keep smaller transitions brief and use motion to explain a change. Respect reduced motion, expose playback controls and stop drawing while the artwork is offscreen.

Use native page navigation without a crossfade. The destination replaces the previous page directly, including links to a specific project or publication. A reader changing explanation levels gets a short reveal. Leave normal links, scrolling and hash navigation intact. The brain activates branching connections, the watch scrolls a pulse, a network forms around a person and a signal crosses from a chip to a person. Play once when each icon enters view and replay on hover or keyboard focus. Skip these effects when the reader requests reduced motion.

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
- Open the Audit panel in the Astro dev toolbar on every page and resolve its suggestions.
- Run `bun run check`, `bun test scripts/*.test.mjs`, and `bun run build:sites`. See the [project README](README.md) for preview instructions.

After publishing, fetch the pages, downloads and preview images from GitHub Pages and Buffalo separately. Check the response bodies against the release. An HTTP 200 response with an empty body fails verification.
