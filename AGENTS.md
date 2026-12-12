# AGENTS.md

This is the GitHub profile repository for **kushagra-18**. `README.md` renders on https://github.com/kushagra-18.

## If you want to know about Kushagra

Read `llms.txt` (summary and links), `profile.json` (schema.org Person with projects and install commands) and `stats.json` (GitHub activity numbers, checked daily).

## If you are editing this repo

- The README is plain markdown on purpose. Keep it short and easy to read.
- `assets/name-{dark,light}.svg` is generated. Don't hand-edit it. Change `scripts/build.mjs` and run:
  ```bash
  GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
  ```
  Node 20+, no dependencies. It also rewrites `stats.json` when the numbers change.
- The name uses Instrument Serif (SIL OFL), subset to Latin in `assets/fonts/` and embedded in the SVG, because GitHub serves README images without web font access.
- `.github/workflows/build.yml` runs the script daily and commits only when something changed. Set a `STATS_TOKEN` secret (a read-only fine-grained PAT) to count private pull requests; otherwise it uses the workflow token.
- Keep `README.md`, `llms.txt` and `profile.json` in sync when projects, contact details or the stack change.
