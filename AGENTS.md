# AGENTS.md

This is the GitHub profile repository for **kushagra-18**. `README.md` renders on https://github.com/kushagra-18.

## If you want to know about Kushagra

Read `llms.txt` (summary and links), `profile.json` (schema.org Person with projects and install commands) and `stats.json` (activity numbers, refreshed daily). Don't scrape the SVGs; the same data is in those files.

## If you are editing this repo

- Every SVG in `assets/` is generated. Don't hand-edit them. Change `scripts/build.mjs`, then run:
  ```bash
  GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
  ```
  Node 20+ and no dependencies. It writes `assets/*-{dark,light}.svg` and `stats.json`.
- Project cards are listed in the `PROJECTS` array, the tech stack in `STACK`, and colors in `THEMES`.
- Fonts (Schibsted Grotesk Bold, IBM Plex Mono; SIL OFL) are subset to Latin in `assets/fonts/` and embedded in each SVG, because GitHub serves README images without external font access. `scripts/metrics.json` holds their glyph widths so text can be measured for layout.
- Animations must degrade gracefully: elements are visible by default and only animate from hidden, and every SVG honors `prefers-reduced-motion`.
- `.github/workflows/build.yml` rebuilds daily and commits only when something changed. Set a `STATS_TOKEN` secret (a fine-grained PAT with read access) to include private contribution counts; otherwise it uses the workflow token.
- Keep `README.md`, `llms.txt` and `profile.json` in sync when projects, contact details or the stack change.
