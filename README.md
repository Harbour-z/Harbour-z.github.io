# Zhidong Zhang (张智栋) · Academic Homepage & Research Blog

Personal academic homepage and standalone research blog of **Zhidong Zhang (张智栋)**, built with Jekyll and hosted on GitHub Pages.

- **Live Site:** [https://zhidongzhang.top](https://zhidongzhang.top)
- **Blog:** [https://zhidongzhang.top/blog/](https://zhidongzhang.top/blog/)
- **RSS Feed:** [https://zhidongzhang.top/feed.xml](https://zhidongzhang.top/feed.xml)
- **中文说明:** [docs/README-zh.md](./docs/README-zh.md)

---

## Design & Architecture Overview

- **Palette & Aesthetic:** *Slate Ink (墨青灰)* — editorial academic typography (`Newsreader` headings + `Inter` body + `JetBrains Mono` metadata/code) on high-transparency misty harbour (light) and twilight alpine (dark) backdrops with frosted glass surfaces.
- **Two-Column Academic Homepage (`/`):** Sticky left profile rail + structured right content column (About + soft-tint research interest pills, News, Projects, Publications, Internships, Education, Honors & Awards). Old `/cn/` and `/about/` paths redirect cleanly to `/`.
- **Standalone Bilingual Blog (`/blog/`):** Completely separated from the homepage profile rail (inspired by Lil'Log), with its own `EN / 中` language switcher (the homepage stays pure English). Includes per-language post/tag filtering, live search, Posts/Archive toggle, paired EN/ZH post switching via `translation_id`, auto-generated sticky right Table of Contents, reading progress hairline bar, MathJax 3 equations, and syntax-highlighted code blocks with one-click copy.
- **Seasonal & Starlight Ambient FX:** Subtle HiDPI canvas particles (`assets/js/ambient-fx.js`) that auto-adapt by month (petite 6-arm winter frost crystals, spring sakura petals, summer sun-motes, autumn ginkgo/maple leaves) and render quiet night stars (plus delicate snow crystals in winter) in dark mode. Toggleable in the footer; honors `prefers-reduced-motion`.

---

## Repository Map (Where Everything Lives)

| Path | Purpose |
| :--- | :--- |
| `_config.yml` | Global site metadata, author sidebar profile (`author.*`), permalink rules (`/blog/:year/:month/:day/:title/`), and plugins |
| `_pages/about.md` | **Homepage content**: About bio, research interest pills, News, Internships, Education, Honors & Awards |
| `_pages/blog.md` | Standalone `/blog/` index page entry |
| `_posts/` | **All blog posts** (`YYYY-MM-DD-slug.md` for EN, `YYYY-MM-DD-slug-zh.md` for ZH) |
| `_data/projects.yml` | Featured open-source projects rendered in the Projects section |
| `_data/publications.yml` | Publications list (empty `[]` displays a clean placeholder; adding entries automatically renders cards + BibTeX drawer) |
| `_data/navigation.yml` | Top masthead anchor links on the homepage |
| `images/` | Avatar (`profile.png`), scenic backdrops (`bg-light.jpg`, `bg-dark.jpg`), favicons & `site.webmanifest` |
| `images/blog/<slug>/` | **Recommended folder for images used inside blog posts** |
| `files/` | Static downloadable files (e.g. `files/CV.pdf` when ready) |
| `_layouts/` | Page layouts: `default.html`, `home.html`, `blog.html`, `post.html` |
| `_includes/` | Reusable partials: `head.html`, `head/custom.html`, `seo.html`, `masthead.html`, `author-profile.html`, `projects.html`, `publications.html`, `footer.html`, `scripts.html` |
| `_sass/slate/` | Modular Slate Ink SCSS partials (`_tokens`, `_base`, `_layout`, `_components`, `_blog`, `_syntax`, `_print`) imported by `assets/css/main.scss` |
| `assets/js/` | `theme-switch.js` (light/dark), `ambient-fx.js` (seasonal/starlight canvas), `site.js` (copy email, BibTeX, blog EN/中文 switching & filters, post TOC, progress bar, code copy) |
| `google_scholar_crawler/` | Optional GitHub Actions script to sync Google Scholar citation counts |

---

## Publishing a New Blog Post (Guide for Author & AI Assistants)

Whenever a new article/draft is ready (including when pasted directly into a future AI chat), follow these exact steps to publish it to `/blog/`:

### 1. Create the Markdown file(s) under `_posts/`

The blog supports **single-language posts** (English-only or Chinese-only) as well as **paired bilingual posts** (EN + 中文):

- **English post:** `_posts/YYYY-MM-DD-short-english-slug.md` (`lang: en`)
- **Chinese post:** `_posts/YYYY-MM-DD-short-english-slug-zh.md` (`lang: zh`)
- Always use lowercase ASCII letters, digits, and hyphens in the filename slug (even for Chinese posts) so URLs remain clean and portable:
  - EN URL: `/blog/YYYY/MM/DD/<short-english-slug>/`
  - ZH URL: `/blog/YYYY/MM/DD/<short-english-slug>-zh/`

### 2. Add YAML Front Matter

Place the following front matter at the very top of the file:

```yaml
---
layout: post
lang: zh                     # "en" or "zh" (defaults to "en" if omitted)
translation_id: rollout-infra # Optional: set the SAME id on paired EN & ZH files
title: "Your Article Title Here"
date: 2026-12-30 12:00:00 +0800
tags:
  - AI Infra
  - AI Agents
summary: "A concise 1–2 sentence abstract shown on /blog/ feed cards and SEO metadata."
math: true
# updated: "2027-01-05"      # Optional: shown in post header when set
---
```

**Bilingual Conventions:**
- **Paired bilingual article:** Create both `YYYY-MM-DD-slug.md` (`lang: en`) and `YYYY-MM-DD-slug-zh.md` (`lang: zh`) with the **same `translation_id`**. On `/blog/`, each language mode shows only its matching card (zero duplicates); inside the article, both the masthead `EN / 中` toggle and the inline `阅读中文版` / `Read in English` button jump directly between the two versions.
- **Single-language article (e.g. Chinese-only draft):** Create just `YYYY-MM-DD-slug-zh.md` with `lang: zh` (omit `translation_id`). In `/blog/` Chinese mode it displays normally; in English mode a subtle cross-language notice lets visitors know additional Chinese-only posts exist and switch with one click.
- Keep `tags` consistent with existing categories when possible (e.g., `AI Agents`, `AI Infra`, `Post-Training`, `AI Safety`, `Systems`, `Paper Notes`, `Notes` / `随笔`). Tag counts and visibility auto-adjust per active blog language.
- `summary` is strongly recommended so `/blog/` cards and Open Graph previews display a crisp description instead of raw truncated Markdown.
- `math: true` is enabled by default for all posts (`_config.yml`), supporting `$inline$` and `$$display$$` LaTeX via MathJax 3.

### 3. Store Post Images (If Any)

Save all figures/images for a post under a dedicated slug subfolder:

```text
images/blog/<short-english-slug>/architecture.png
```

Reference them in Markdown with root-relative paths:

```markdown
![System architecture overview](/images/blog/<short-english-slug>/architecture.png)
```

### 4. Structure & Automatic Features

- Use `##` and `###` headings for sections — the sticky right **On This Page (TOC)** sidebar appears automatically whenever a post has 2 or more `h2`/`h3` headings.
- Use fenced code blocks with language identifiers (e.g. `` ```python ``, `` ```bash ``, `` ```cpp ``) for Rouge syntax highlighting and automatic one-click **Copy** buttons.
- Reading time, `/blog/` feed card, year-grouped Archive entry, live search index, RSS `/feed.xml`, and `sitemap.xml` all update automatically on build — no index files need manual editing.

### 5. Verify & Push

```bash
# Build locally to confirm zero Markdown/Liquid errors
bundle exec jekyll build
# (If local system Ruby differs from vendor/bundle, run:)
JEKYLL_NO_BUNDLER_REQUIRE=true jekyll build

# Commit and push to main (GitHub Actions builds & deploys automatically)
git add _posts/YYYY-MM-DD-short-english-slug.md images/blog/
git commit -m "blog: add <short title>"
git push origin main
```

---

## Updating Other Site Content

### Adding a New Publication

Edit [`_data/publications.yml`](./_data/publications.yml) and append an entry (see the commented schema inside that file):

```yaml
- title: "Paper Title"
  authors:
    - "Zhidong Zhang"
    - "Coauthor Name"
  venue: "NeurIPS 2026"
  year: 2026
  highlight: "Spotlight" # optional
  summary: "One-line takeaway." # optional
  links:
    paper: "https://arxiv.org/abs/xxxx.xxxxx"
    code: "https://github.com/Harbour-z/..."
    project: ""
  bibtex: |
    @inproceedings{zhang2026example,
      title={Paper Title},
      author={Zhang, Zhidong and Name, Coauthor},
      booktitle={NeurIPS},
      year={2026}
    }
  scholar_id: "" # optional Google Scholar pub ID for live citation badge
```

As soon as `_data/publications.yml` contains at least one item, the homepage Publications section automatically switches from its reserved placeholder to full academic cards with self-author highlighting and collapsible BibTeX drawers.

### Updating Projects, News, Internships, or Profile Links

- **Projects:** Edit [`_data/projects.yml`](./_data/projects.yml).
- **Bio, Research Pills, News, Internships, Education, Honors:** Edit [`_pages/about.md`](./_pages/about.md).
- **Sidebar Profile & Optional Links (CV, Google Scholar, ORCID):** Edit `author:` in [`_config.yml`](./_config.yml). Leaving optional fields empty hides them cleanly.

---

## Local Development & Previewing Seasonal FX

```bash
# Standard local dev server with livereload
./run_server.sh

# Or build directly with system Jekyll when Ruby version differs from vendor/bundle
JEKYLL_NO_BUNDLER_REQUIRE=true jekyll serve --host 127.0.0.1 --port 4000
```

- **Preview any season in light mode** by appending `?season=winter`, `?season=spring`, `?season=summer`, or `?season=autumn` to the URL (e.g., `http://127.0.0.1:4000/?season=autumn`).
- **SCSS Compatibility Note:** GitHub Pages CI builds via the `github-pages` gem (Jekyll 3.10 + Ruby Sass 3.7). Keep `_sass/slate/*.scss` on classic `@import` and `rgba(...)` syntax rather than Dart-Sass-only features (`@use`, `math.div`, `rgb(r g b / a)`).

---

## Deployment & Optional Google Scholar Sync

- Pushing to `main` automatically runs [`.github/workflows/jekyll.yml`](./.github/workflows/jekyll.yml) and deploys to `https://zhidongzhang.top`.
- To enable automatic citation counts once you have a Google Scholar profile:
  1. Set `author.googlescholar` in `_config.yml`.
  2. Add repository secret `GOOGLE_SCHOLAR_ID` under **Settings → Secrets and variables → Actions**.
  3. The crawler workflow will publish citation JSON to the `google-scholar-stats` branch; when `GOOGLE_SCHOLAR_ID` is unset, it skips gracefully with exit code `0`.
