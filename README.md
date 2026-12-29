# Portfolio

Astro generates a static website. The production hosts need only a directory of files. The site uses TypeScript, Markdown, YAML, CSS, SVG and Canvas. No site database or server process is required.

See the [design guide](design.md) for the light and Charcoal palettes, typography, page layouts, artwork and accessibility checks.

## Run locally

Use Bun 1.4.4 and Node.js 24 at the root of this repository. The build is self-contained. It includes the data, published articles, artwork, photos, figures, CV, paper downloads and `bun.lock`.

```sh
bun install --frozen-lockfile
bun run check
bun test scripts/*.test.mjs
bun run build:sites
bun run preview
```

Use `bun run dev` for local development. Restart it after changing the YAML or blog files so the build can regenerate assets and reread the records. Use HTTP to open the site because links include the hosting path.

Use `bun run build:preview` to copy a fresh production build to `out/` for local preview. Run `bun run preview:concepts` to include the optional art studies and homepage designs. Neither production build includes the concepts.

## Project layout

- `src/` contains the Astro application, components, layouts, styles, browser scripts, assets and editorial content.
- `scripts/` contains build, editorial, test and verification tools.
- `data/`, `figures/`, `papers/` and `downloads/` contain the complete public inputs. A separate export step updates these tracked copies. Website scripts and Astro read the local files even when the site is checked out independently.
- `designs/` contains optional standalone visual studies used by the local concepts preview.
- Astro's `publicDir` is generated into the ignored `.assets/` or `.review-assets/` directory. The asset script recreates these directories before development and builds, keeping generated files separate from the source tree.

## Write and review a post

Run `bun run post -- "How does ear EEG work?"`. This creates a draft under `src/content/blog/posts`. The filename determines the URL. Keep it stable when editing the title. Keep private drafts in the editorial workspace. Draft flags hide posts from builds but cannot hide files committed to a public repository.

- Set the title, summary, topic and date. Use `topic` for one broad category, such as Scientific Visualization. It appears on the site, the sharing card and in RSS.
- Write one article for one reader: a technical person who has never worked with EEG, such as an engineer, a data scientist or a graduate student from another field. A post has a single version of its text. Chosen in December 2026, to be reviewed after a few posts.
  - Spell out and explain each term from brain research once, where it first appears.
  - Use the real term, then a short meaning. Don’t replace it with something vague.
  - Don’t explain general technical words, such as model, training or average.
  - Put finer details under a last section on sources and limits.
  - Make each point directly. Don’t announce it first, as in “Here’s the check”, and don’t end on a short dramatic line.
  - Start each section with a question and end it with what was settled.
- Omit authors to use the site owner. For collaborations list all authors in order with optional affiliations and profile URLs. Set `paper` to a published record ID from `data/publications.yaml` to add citations and reciprocal links.
- Store images in `src/content/blog/uploads` with simple filenames such as `behind-ear.webp`. Use `![Description](/uploads/behind-ear.webp)` in Markdown. A cover also needs an alt description. Only referenced images are copied and converted to WebP for page delivery. Use `/research/` for site links. The build adds the Buffalo prefix.
- Run `bun run review` and `bun run review:serve` for a loopback preview with drafts. Rebuild after changes. Keep `dist-review` private. Only files with an explicit `draft: false` enter normal builds. Dates order posts and do not schedule publication.
- To unpublish, mark a post as a draft or remove its file and rebuild. When replacing files on a manual host, remove the old generated post and unused media there too.

## Interactive articles and visual essays

Use one command per new article from this repository. Each starts as a draft.

| Format   | Command                                       | Best for                                        |
| -------- | --------------------------------------------- | ----------------------------------------------- |
| Markdown | `bun run post -- "Field notes"`             | Text, figures and contributor drafts            |
| MDX      | `bun run post -- --mdx "Reading a signal"`  | Markdown with interactive Astro components      |
| Astro    | `bun run post -- --astro "Inside a signal"` | A custom layout with the full width of the site |

For MDX and Astro, open the new folder in `src/content/essays/`. Its name determines the URL. Edit `post.yaml` for title, date, topic, summary and draft status. The same optional authors, cover, alt and paper fields work across formats. Keep each slug unique across the whole blog.

Write the article in `index.mdx` or `index.astro`. The site supplies the title, author line, navigation, metadata and paper links. Begin with prose or a second-level heading. A new essay includes a working example you can remove. Here is a minimal MDX body.

```mdx
import PhaseMixer from '../../../components/PhaseMixer.astro'

## When waves meet

Move the slider until the sum disappears.

<PhaseMixer phase={90} />
```

- Use relative image imports for essay illustrations. For internal links, import `path` from `../../../lib/urls` and use `<a href={path('research/')}>Research</a>` so Buffalo's URL prefix works. Give custom elements and headings unique IDs.
- Start each part with a second-level heading. Three or more give the article its list of sections. Headings in Markdown and MDX get an address on their own. In a custom `.astro` article, write one yourself, such as `<h2 id="signal">Signal</h2>`. The blog list shows a reading time from the word count. Code, tags and link addresses don’t count.
- Run `bun run drafts` and open the local URL printed in the terminal. Visit `/blog/` and choose the draft. Stop with Ctrl+C and rerun after edits. For live editing, use `REVIEW_DRAFTS=1 bun run dev -- --host 127.0.0.1` and restart after metadata changes.
- For publication, set `draft: false`, check both builds and push the reviewed website changes to `main`. A public Git commit exposes the source of any drafts included in it.
- MDX and Astro can execute code. Review changes before running them. The separate editorial export, `BLOG_DIR` previews and acceptance commands only handle Markdown and its media. Add interactive elements in the website repository after editorial review.

## Collaborators and Pages CMS

The local editorial configuration lives in `src/content/blog/.pages.yml`. To prepare a new private content repository, run `bun run blog:export -- /path/to/new-folder`. This copies only the editor configuration, Markdown posts and uploads, including drafts. Without a target path the command creates an ignored `editor` folder. Use the contents of that folder as the root of a separate private repository. Connect [Pages CMS](https://pagescms.org/docs/guides/collaborators/) to that repository only. Invite contributors there. Editors can change or delete the exposed entries. They do not need access to this portfolio or its deployment credentials.

Review a checkout of their edits with `BLOG_DIR=/absolute/path/to/editor bun run review`, followed by `bun run review:serve`. Run `BLOG_DIR=/absolute/path/to/editor bun run blog:accept -- post-slug` to import a reviewed article, set its draft flag to false and copy its referenced images into this project. The command defaults to the local `editor` folder. It leaves the editorial copy untouched. Review removals separately. Inspect the diff, run the tests and build, and merge the reviewed changes into the website source branch. This handoff keeps the editorial copy separate from deployment. No external editor account or repository is created by these commands.

## SEO, analytics and releases

- `bun run build` writes `dist/` for https://anarghya-das.github.io/. For a project path, prefix the command with `SITE_URL=https://anarghya-das.github.io/portfolio/`.
- `bun run build:ub` writes `dist-ub/` for https://www.acsu.buffalo.edu/~anarghya/. A Buffalo release uses the contents of that directory in `public_html`. Back up the existing site first. Check the CV, personal contact information and distribution rights for each paper and poster before uploading.
- Use `bun run build:sites` for a release. It builds both targets, sets GitHub Pages as the canonical URL for the mirror and checks that the outputs match after accounting for hosting paths, analytics host, Astro's base-path-specific asset hashes and the legacy CV alias. The build generates a sitemap, RSS, social images, structured data and redirects for old article links. Submit the primary `sitemap-index.xml` to Search Console. A personal Buffalo directory cannot control the host's root robots file.
- Copy `.env.example` to `.env.local` to set public Google Analytics and Search Console identifiers. Leave them blank to disable. The analytics script runs only on the configured hostname. It measures sharing clicks, CV clicks, publication links, email and GitHub clicks. Review privacy and consent requirements before enabling it. No secret belongs in a public variable.
- CI checks both outputs before publishing. With `PUBLISH_PORTFOLIO=true`, a release on the default branch deploys `dist/` to GitHub Pages and saves the matching Buffalo build as `buffalo-<commit SHA>` for 14 days. With `PUBLISH_BUFFALO=true`, the `publish-buffalo` job also uploads that build to Buffalo with `scripts/deploy-buffalo.sh` and compares every uploaded file with the public site. With `BUFFALO_PRUNE=true` it then removes files the build no longer contains, so Buffalo mirrors the release. Without `PUBLISH_BUFFALO`, upload by hand. Verify both public addresses before reporting them in sync.

## Update the site

The portfolio workspace can export the professional records and documents here. When working through that workspace, edit its source YAML and run its sync command before committing the updated website. No sync step is needed to build a standalone clone.

- Add a paper to `data/publications.yaml` once. Use a stable ID, a year, and a date when known. The archive includes published and accepted work. It labels accepted work and excludes submissions. Within a year, papers with a month appear first. Ties follow file order.
- Add a DOI or an official `publisher` URL. For a locally hosted version, save the file in `papers/` and put its filename in `pdf` or `poster`. Only referenced PDFs are copied by the build. The `code` field adds a repository link. BibTeX is generated for each record. Build into a clean output directory for a public release to avoid stale files.
- Set the paper's `project` to the project ID, such as `mrehab`. A project can also reference a paper by ID in its existing `related_publications` list. Use this for papers relevant to several projects. A paper appears only once per project.
- Edit `research_areas` in `data/website.yaml` to change Research on Home and the topics on the Research page. An area with a `home` entry appears on Home, and the first one leads. `home` holds the `question`, a `description` of who could benefit and a `visual` with its `credit`. Each area lists `topics`, which join studies that share a problem. Give a topic a `motivation` of up to 45 words and a `story` of up to 110. The chips on Home use its `label`, or its `title` without one. Topics follow the order in the file. Add a `chart` to show scores. When studies or topics merge, list the old IDs under `formerly` so old links still work. Name a blog post under `article` to link it from the topic. The link appears once the post is published.
- A topic names records from `data/projects.yaml` under `projects` and any other papers under `papers`. The build stops if a paper is missing or still under review, so add it once it is accepted. Read the papers under a topic opens Publications filtered by its title. Any search works in the address, such as `publications/?q=mrehab`. Invention disclosures come from `data/disclosures.yaml`. The animated linework is decorative. A topic’s `figure` names an `image` in `figures/`. Its fields give alternative text and a `credit` with the source paper ID and panel. List app screens under `screens` with an image name from `figures/` and alternative text. The citation appears under the figure. One footer note covers the license. The three current sources are CC BY 4.0. Check the license for any new figure and update the credit if it differs. The Recognition page lists every entry from `data/awards.yaml`, newest first, followed by entries without a year. Select homepage highlights and their related papers in the `recognition` list in `data/website.yaml`.
- The wrist motion figure on Home redraws the x-axis wrist rotation from [Das et al., Figure 10](https://www.jmir.org/2025/1/e67186/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). `figures/gestures.json` holds the readings behind the published lines, taken from the analysis data. The empty first sample is left out.
- The ear listening figure on Home redraws the average response from [Das et al., Figure 2d](https://doi.org/10.1038/s41598-026-80432-1) (CC BY 4.0). `figures/ear-response.json` holds the average and standard error of 34 people, computed from the analysis data. It contains no individual results.
- The filter figures in the blog use `figures/filter.json`. It holds averages computed from the public PROTEUS recordings by [Dreyer et al.](https://doi.org/10.82901/nemar.nm000290) (CC BY 4.0). It also holds the scores of a simple decoder that was always tested on a person it was not trained on. The file has no participant codes and no results for single people.
- Add news stories to `data/media.yaml` with a title, outlet, month and year, URL and a one-sentence summary. They appear under In the news on Recognition, newest first. Add `project` to link the story from its topic on Research and back. Add `quote` with its text and speaker to show a pull quote while the story leads. Quote the article exactly.
- Update profile links in `data/contact.yaml` and the current position in `data/appointments.yaml`. The build reads the existing `downloads/anarghya_cv.pdf` directly. Replace that PDF after a CV update.
- Rebuild after edits. On localhost, the share button copies the article with its source. On a public host it copies a link to it.

The original comparison in `designs/index.html` is a separate design study. To compare the Weave and Field animations, use the optional concepts build. It creates an optional `out/studies.html` with the same homepage content. The main site shows Signals in Flight beside the introduction and shows scroll progress under the navigation. Edit the explanations in `data/website.yaml` and rebuild both pages to refresh the comparison.

## Full homepage concepts

Run `bun run preview:concepts` to include Folio, Trace and the optional book-cover layout in the preview. Open `blog-covers.html#book-covers` to compare three recent covers with the single illustrated feature on Home. Open `folio.html` or `trace.html` in the output folder. The two concepts use the same biography, papers, and research examples as the homepage. Their links open the regular research, publications, and blog pages. The illustrations are mathematical sketches. Each entry under `interpretation` in the site YAML pairs a finding with its limits and a publication ID. Keep model performance, explanations of individual predictions, and evidence of clinical usefulness distinct when adding examples.

## Moving prints

The optional `--concepts` build includes `art.html#bloom`, `art.html#flight` and `art.html#stillwater`. These share the original homepage layout and leave the default artwork unchanged. The captions live in `research_art` in `data/website.yaml`. The four published curves credited below are resampled and individually scaled. They shape the paired petal edges, the flock and the ridgelines. The person, scenery and motion are artistic choices. These prints do not depict clinical outcomes. No raw participant files are loaded.

### A Mind in Flight

Signals in Flight is the standalone homepage artwork. The pause and info buttons sit beside the portrait illustration. The optional `--concepts` build preserves the links `flight.html#listener` and `flight.html#chorus` for viewing each print separately. Their captions live in `flight_studies` in `data/website.yaml`. Both use published figures from [Das et al.](https://doi.org/10.1038/s41598-026-80432-1) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

In Signals in Flight, each of four curves in Figure 2a shapes a flight path. The same 250 ms measurements used for the poppy below control each flock’s forward speed and spread. Gold marks the sound during the silent 22.5 second loop. Open the artwork note to follow one flock. In the article, select a channel label to highlight its birds and read the variation for that channel. Select it again to restore the full view. Bird size and pointer depth are illustrative.

In Thirty-Four Voices, one bird represents each dot in Figure 2c. The relative heights from the garden set how far each bird rises and falls. The 18 second rhythm, positions, colors and wingbeats are artistic choices. The dots are summary measures, so this view does not replay recordings.

### The Sound of Thought

Open `thought.html` in the same build for a standalone preview of the poppy. The four published curves shape the petals. Each trace also controls the opening of one pair. The build interpolates the plotted curves at 125 Hz and calculates the population standard deviation within each 250 ms window, rounded to the nearest microvolt. All 120 rounded values matched the source arrays for Figure 2a in a local check. The build needs only the published curves.

Each channel is scaled to its own range. A cubic spline smooths the movement and blends the end into the start. The 7.5 s trial plays silently over 22.5 s. The gold center marks the five seconds of sound in the study, from 3 to 18 seconds in the animation. It marks stimulus timing and does not attribute any change in the recording to the sound.

### Garden of Minds and Individuality

The optional `garden.html` and `individuality.html` pages share 34 flowers. Select one in the garden to open its portrait. Individuality starts with a random flower. “Another bloom” visits all 34 before repeating.

The two views use the 34 published dots in Figure 2c of [Das et al.](https://doi.org/10.1038/s41598-026-80432-1) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Each dot represents the baseline aperiodic exponent of one participant’s ear EEG during the listening task. `garden.json` comes from the analysis data. Only the sorted relative heights, rounded to a 0–100 scale, are retained. No personal identifiers, group labels, or recordings are used. Height shapes the petal curves. Position in the sorted list determines the number of outer petals and seeds the fine details. Color, location and breeze are artistic choices.

## Signal animation studies

Open `signals.html` after building with `--concepts`. The links `#mask`, `#portrait` and `#phase` select a study. The masking and phase examples use simulated data. The portrait interpolates the L5 curve from the published figure credited below, applies an 8–12 Hz filter and plots pairs of readings 24 ms apart. Only the comparison page loads the signal studies.

## Scroll previews

The same `--concepts` build produces `motion.html`. Use `?mode=ribbon`, `?mode=chapters`, or `?mode=unfold` to open a particular effect. The comparison uses the homepage content and links. Scroll normally or select Play tour. Scrolling or pressing Escape stops playback. With reduced motion enabled, Next moves between sections without automatic scrolling. The standard site uses native page scrolling. Both builds show reading progress along the bottom of the header. The line updates when content expands or filters change the page height.

## Signal functions in Chapters

Only the optional `motion.html?mode=chapters` study uses mother wavelets. The wavelet sits beside the wordmark on desktop and below the navigation on smaller screens. Existing `chapters.html` bookmarks show the standard homepage. Select the waveform or its info icon to see the name and explanation. The six small drawings in the dialog jump to the corresponding sections. The lighter lines show variations in scale. Reduced motion changes the graphic only at chapter boundaries. The separate comparisons remain available through `?signal=sinc`, `?signal=filter`, and `?signal=eeg`. Select Wavelets to resume automatic selection.

The keys under `chapter_wavelets` in `data/website.yaml` correspond to `data-chapter` on the page. The curves use display scaling. Morlet, the first Gaussian derivative, Mexican hat and Haar use analytical functions. Daubechies 7 and the analysis wavelet of the biorthogonal 2.4 pair use [PyWavelets wavefun](https://pywavelets.readthedocs.io/en/latest/ref/wavelets.html) samples. Regenerate the checked-in samples with `uv run figures/sample-wavelets.py`. The ordinary build uses the checked-in samples.

The optional recording adapts the four traces from Das et al., [Figure 2a](https://doi.org/10.1038/s41598-026-80432-1) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The plot uses the figure’s time and voltage scale bars. The curves are recolored, recentered per channel, and shown in excerpts. They represent one preprocessed trial. `figures/ear-eeg.json` holds the published trial, taken from the analysis data. It covers the same four electrodes and time window as the figure, without a participant ID.
