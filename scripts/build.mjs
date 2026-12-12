#!/usr/bin/env node
// Builds the name header (assets/name-{dark,light}.svg) and stats.json from live GitHub data.
// Run: GITHUB_TOKEN=... node scripts/build.mjs   (CI runs it daily, see .github/workflows/build.yml)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const USER = 'kushagra-18';

// ─── name header ──────────────────────────────────────────────────────────────
// GitHub serves README images without access to web fonts, so the font is embedded (subset to Latin).
const font = readFileSync(join(ROOT, 'assets/fonts/IS-R.woff2')).toString('base64');
const COLORS = { dark: '#E6EDF3', light: '#1F2328' }; // GitHub's own text colors

for (const [mode, color] of Object.entries(COLORS)) {
  writeFileSync(join(ROOT, `assets/name-${mode}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="96" viewBox="0 0 900 96" role="img" aria-label="Kushagra Sharma">
<title>Kushagra Sharma</title>
<style>@font-face{font-family:'IS';src:url(data:font/woff2;base64,${font}) format('woff2')}</style>
<text x="0" y="74" fill="${color}" font-family="'IS', 'Instrument Serif', Georgia, serif" font-size="80" letter-spacing="-1">Kushagra Sharma</text>
</svg>
`);
}

// ─── stats.json (for agents) ──────────────────────────────────────────────────
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || execSync('gh auth token').toString().trim();
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': USER },
  body: JSON.stringify({
    query: `query($login:String!){ user(login:$login){
      pullRequests{totalCount}
      repositories(ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false, first:100){ totalCount nodes{
        stargazerCount languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } } }
      contributionsCollection{ totalCommitContributions restrictedContributionsCount
        contributionCalendar{ totalContributions weeks{ contributionDays{ contributionCount } } } }
    }}`,
    variables: { login: USER },
  }),
});
const { data, errors } = await res.json();
if (errors) throw new Error(JSON.stringify(errors));
const u = data.user;

const SKIP = new Set(['HTML', 'CSS', 'SCSS', 'Jupyter Notebook', 'Dockerfile', 'Makefile', 'Procfile', 'Blade', 'Hack', 'Less']);
const langs = {};
for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
  if (!SKIP.has(e.node.name)) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
}
const total = Object.values(langs).reduce((a, b) => a + b, 0);
const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
let longest = 0, run = 0;
for (const d of days) { run = d.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }

const stats = {
  contributions_last_year: u.contributionsCollection.contributionCalendar.totalContributions,
  commits_last_year: u.contributionsCollection.totalCommitContributions + u.contributionsCollection.restrictedContributionsCount,
  active_days_last_year: days.filter((d) => d.contributionCount > 0).length,
  longest_streak_days: longest,
  pull_requests_total: u.pullRequests.totalCount,
  stars_total: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
  public_repos: u.repositories.totalCount,
  languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([name, size]) => ({ name, percent: +((size / total) * 100).toFixed(1) })),
};
// Only rewrite when the numbers change, so the daily job doesn't commit noise.
const path = join(ROOT, 'stats.json');
let prev = {};
try { prev = JSON.parse(readFileSync(path, 'utf8')); } catch {}
delete prev.updated;
if (JSON.stringify(prev) !== JSON.stringify(stats)) {
  writeFileSync(path, JSON.stringify({ updated: new Date().toISOString(), ...stats }, null, 2) + '\n');
}
console.log('built', stats);
