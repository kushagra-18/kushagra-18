#!/usr/bin/env node
// Renders every SVG in /assets from live GitHub data, in a dark and a light theme.
// Run: GITHUB_TOKEN=... node scripts/build.mjs   (CI runs it daily, see .github/workflows/build.yml)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const USER = 'kushagra-18';
const ICONS = JSON.parse(readFileSync(join(ROOT, 'scripts/icons.json'), 'utf8'));
const METRICS = JSON.parse(readFileSync(join(ROOT, 'scripts/metrics.json'), 'utf8'));
const FONT_B64 = Object.fromEntries(
  ['IS-R', 'IS-I', 'JBM-400', 'JBM-700'].map((f) => [f, readFileSync(join(ASSETS, 'fonts', f + '.woff2')).toString('base64')]),
);

// ─── design tokens ────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg: '#0A0B0F', surface: '#101218', surface2: '#151821', border: '#222634', grid: '#2A2F3F',
    text: '#EEEDE9', muted: '#9095A6', faint: '#555B6E',
    amber: '#FFB547', rose: '#FF6B81', mint: '#5EEAD4',
    heat: ['#161922', '#3D2C14', '#7A5219', '#C9821F', '#FFB547'],
    glowA: 0.22, glowB: 0.14,
  },
  light: {
    bg: '#FBFAF6', surface: '#FFFFFF', surface2: '#F5F3EC', border: '#E6E2D8', grid: '#DCD7CA',
    text: '#16171C', muted: '#62667A', faint: '#A3A6B3',
    amber: '#C46A06', rose: '#D6264F', mint: '#0E8F82',
    heat: ['#EFECE3', '#FBDDB0', '#F5B562', '#DE8A1E', '#A85A06'],
    glowA: 0.16, glowB: 0.10,
  },
};
const SERIF = "'IS', 'Instrument Serif', Georgia, serif";
const MONO = "'JBM', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

// ─── helpers ──────────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('en-US');
const measure = (text, font, size, tracking = 0) =>
  [...text].reduce((w, ch) => w + (METRICS[font][ch] ?? 0.6) * size + tracking, 0);

function fontFaces(list) {
  const map = { 'IS-R': ['IS', 'normal', 400], 'IS-I': ['IS', 'italic', 400], 'JBM-400': ['JBM', 'normal', 400], 'JBM-700': ['JBM', 'normal', 700] };
  return list
    .map((f) => `@font-face{font-family:'${map[f][0]}';font-style:${map[f][1]};font-weight:${map[f][2]};src:url(data:font/woff2;base64,${FONT_B64[f]}) format('woff2')}`)
    .join('');
}

function svg(w, h, t, fonts, body, { title = '', css = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fontFaces(fonts)}
.serif{font-family:${SERIF}}.mono{font-family:${MONO}}
.t{fill:${t.text}}.m{fill:${t.muted}}.f{fill:${t.faint}}.a{fill:${t.amber}}.n{fill:${t.mint}}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
</style>
${body}
</svg>`;
}

function wrap(text, maxWidth, font, size) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? line + ' ' + w : w;
    if (measure(next, font, size) > maxWidth && line) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function luminance(hex) {
  const c = hex.replace('#', '').match(/../g).map((x) => {
    const v = parseInt(x, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
function iconColor(slug, t) {
  const hex = ICONS[slug]?.hex || t.text;
  return contrast(hex, t.surface2) < 2.2 ? t.text : hex;
}
const icon = (slug, x, y, size, color) =>
  ICONS[slug] ? `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${ICONS[slug].d}" fill="${color}"/>` : '';

const starPath = (x, y, s, fill) =>
  `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${fill}" d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.53L12 17.5l-5.87 3.07 1.12-6.53L2.5 9.41l6.56-.95z"/>`;
const checkPath = (x, y, s, stroke) =>
  `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M4 12.5l5 5L20 6.5" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const linkedinGlyph = (x, y, s, fill, bg) =>
  `<g transform="translate(${x} ${y}) scale(${s / 24})"><rect width="24" height="24" rx="4" fill="${fill}"/><rect x="5" y="9.5" width="3" height="9" fill="${bg}"/><circle cx="6.5" cy="6.3" r="1.8" fill="${bg}"/><path d="M10.5 9.5h2.9v1.3c.5-.9 1.6-1.6 3.1-1.6 2.6 0 3.5 1.6 3.5 4.3v5h-3v-4.4c0-1.2-.3-2.1-1.5-2.1s-1.9.9-1.9 2.1v4.4h-3.1z" fill="${bg}"/></g>`;

function bgCard(w, h, t, id, { rx = 18, glow = 'amber', gx = w, gy = 0, gr = 340 } = {}) {
  const col = glow === 'mint' ? t.mint : t.amber;
  return `<defs><radialGradient id="g-${id}" cx="${gx}" cy="${gy}" r="${gr}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="${t.glowA}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${t.surface}" stroke="${t.border}"/>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="url(#g-${id})"/>`;
}

// ─── data ─────────────────────────────────────────────────────────────────────
async function gql(query, variables = {}) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || execSync('gh auth token').toString().trim();
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': USER },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

async function loadData() {
  const d = await gql(`query($login:String!){ user(login:$login){
    followers{totalCount}
    pullRequests{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false, first:100){ totalCount nodes{
      name stargazerCount
      languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name color } } } } }
    contributionsCollection{
      totalCommitContributions restrictedContributionsCount totalPullRequestContributions totalIssueContributions
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  }}`, { login: USER });
  const u = d.user;
  const repos = u.repositories.nodes;
  const stars = Object.fromEntries(repos.map((r) => [r.name, r.stargazerCount]));
  const totalStars = repos.reduce((s, r) => s + r.stargazerCount, 0);

  const SKIP = new Set(['HTML', 'CSS', 'SCSS', 'Jupyter Notebook', 'Dockerfile', 'Makefile', 'Procfile', 'Blade', 'Hack', 'Less']);
  const langs = {};
  for (const r of repos) for (const e of r.languages.edges) {
    if (SKIP.has(e.node.name)) continue;
    langs[e.node.name] ??= { size: 0, color: e.node.color || '#888' };
    langs[e.node.name].size += e.size;
  }
  const sorted = Object.entries(langs).sort((a, b) => b[1].size - a[1].size);
  const total = sorted.reduce((s, [, v]) => s + v.size, 0);
  const top = sorted.slice(0, 6).map(([name, v]) => ({ name, color: v.color, pct: (v.size / total) * 100 }));
  const otherPct = 100 - top.reduce((s, l) => s + l.pct, 0);
  if (otherPct > 0.5) top.push({ name: 'Other', color: null, pct: otherPct });

  const cc = u.contributionsCollection;
  const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  let longest = 0, run = 0;
  for (const day of days) { run = day.contributionCount ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0;
  let i = days.length - 1;
  if (days[i] && days[i].contributionCount === 0) i--; // today may simply not have happened yet
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;

  return {
    stars, totalStars, repoCount: u.repositories.totalCount, followers: u.followers.totalCount,
    prsAllTime: u.pullRequests.totalCount,
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prs: cc.totalPullRequestContributions, issues: cc.totalIssueContributions,
    contributions: cc.contributionCalendar.totalContributions,
    weeks: cc.contributionCalendar.weeks, current, longest, activeDays: days.filter((x) => x.contributionCount > 0).length, langs: top,
  };
}

// ─── hero ─────────────────────────────────────────────────────────────────────
function hero(t) {
  const W = 900, H = 420;
  const nowLines = [
    'shipping the AutoDM MCP server for agents',
    'writing agent skills: one prompt, one video',
    'tuning queues, caches and Postgres for calm p99s',
    'engineering backends at Acquia',
  ];
  const cycle = nowLines.length * 4;
  const nowX = 56 + measure('$ now ', 'JBM-400', 13);
  const rotating = nowLines.map((line, i) => {
    const cx = nowX + measure(line, 'JBM-400', 13) + 4;
    return `<g class="rot rot${i}" style="animation-delay:${i * 4}s"><text x="${nowX}" y="372" class="mono t" font-size="13">${esc(line)}</text><rect class="cur" x="${cx}" y="361" width="7.5" height="14" rx="1" fill="${t.amber}"/></g>`;
  }).join('');
  const p = (i) => (i / cycle * 100).toFixed(3);
  const rotCss = `.rot{opacity:0;animation:rot ${cycle}s infinite}.rot0{opacity:1}
@keyframes rot{0%{opacity:0;transform:translateY(6px)}${p(0.35)}%{opacity:1;transform:none}${p(3.6)}%{opacity:1;transform:none}${p(4)}%{opacity:0;transform:translateY(-6px)}100%{opacity:0}}
.cur{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.blob1{animation:drift1 18s ease-in-out infinite alternate}.blob2{animation:drift2 22s ease-in-out infinite alternate}
@keyframes drift1{to{transform:translate(70px,40px)}}@keyframes drift2{to{transform:translate(-80px,-30px)}}
.pulse{animation:pulse 2.4s ease-out infinite;transform-origin:63px 57px}
@keyframes pulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(3.2);opacity:0}}
.flow{stroke-dasharray:3 5;animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-16}}
.rise{animation:rise .9s cubic-bezier(.2,.7,.2,1) backwards}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`;

  // request path: agent → mcp → api → queue / postgres / redis
  const nodes = [
    ['agent', 'claude · gpt', 576, 118], ['mcp', 'tools', 790, 118], ['api', 'nestjs · go', 683, 214],
    ['queue', 'jobs', 566, 308], ['postgres', 'source of truth', 683, 308], ['redis', 'cache', 800, 308],
  ];
  const NW = 104, NH = 46;
  const nodeSvg = nodes.map(([label, sub, cx, cy], i) => `<g class="rise" style="animation-delay:${0.5 + i * 0.08}s">
<rect x="${cx - NW / 2}" y="${cy - NH / 2}" width="${NW}" height="${NH}" rx="11" fill="${t.surface2}" stroke="${t.border}"/>
<text x="${cx}" y="${cy - 2}" text-anchor="middle" class="mono t" font-size="12.5" font-weight="700">${label}</text>
<text x="${cx}" y="${cy + 13}" text-anchor="middle" class="mono f" font-size="9.5">${sub}</text></g>`).join('');
  const paths = {
    p1: `M ${576 + NW / 2} 118 L ${790 - NW / 2} 118`,
    p2: `M 790 ${118 + NH / 2} C 790 175, 683 160, 683 ${214 - NH / 2}`,
    p3: `M 683 ${214 + NH / 2} C 683 262, 566 250, 566 ${308 - NH / 2}`,
    p4: `M 683 ${214 + NH / 2} L 683 ${308 - NH / 2}`,
    p5: `M 683 ${214 + NH / 2} C 683 262, 800 250, 800 ${308 - NH / 2}`,
  };
  const edgeSvg = Object.entries(paths).map(([id, d]) => `<path id="${id}" d="${d}" stroke="${t.grid}" stroke-width="1.3" class="flow"/>`).join('');
  const packet = (path, color, kp, kt, opv, okt, r = 3.6) => `<circle r="${r}" fill="${color}" filter="url(#glow)" opacity="0">
<animateMotion dur="4.2s" repeatCount="indefinite" keyPoints="${kp}" keyTimes="${kt}" calcMode="linear"><mpath href="#${path}"/></animateMotion>
<animate attributeName="opacity" dur="4.2s" repeatCount="indefinite" values="${opv}" keyTimes="${okt}"/></circle>`;
  const packets = [
    packet('p1', t.amber, '0;0;1;1', '0;0.02;0.2;1', '0;1;1;0;0', '0;0.02;0.2;0.21;1'),
    packet('p2', t.amber, '0;0;1;1', '0;0.22;0.4;1', '0;0;1;1;0;0', '0;0.21;0.22;0.4;0.41;1'),
    ...['p3', 'p4', 'p5'].map((pp) => packet(pp, t.amber, '0;0;1;1', '0;0.42;0.6;1', '0;0;1;1;0;0', '0;0.41;0.42;0.6;0.61;1', 3)),
    packet('p2', t.mint, '1;1;0;0', '0;0.66;0.8;1', '0;0;1;1;0;0', '0;0.65;0.66;0.8;0.81;1'),
    packet('p1', t.mint, '1;1;0;0', '0;0.81;0.95;1', '0;0;1;1;0;0', '0;0.8;0.81;0.95;0.96;1'),
  ].join('');

  const first = 'Kushagra';
  const body = `<defs>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${t.grid}"/></pattern>
<radialGradient id="fade" cx=".62" cy=".5" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
<radialGradient id="b1"><stop offset="0" stop-color="${t.amber}" stop-opacity="${t.glowA}"/><stop offset="1" stop-color="${t.amber}" stop-opacity="0"/></radialGradient>
<radialGradient id="b2"><stop offset="0" stop-color="${t.mint}" stop-opacity="${t.glowB}"/><stop offset="1" stop-color="${t.mint}" stop-opacity="0"/></radialGradient>
<linearGradient id="name" x1="0" x2="1"><stop offset="0" stop-color="${t.amber}"/><stop offset="1" stop-color="${t.rose}"/></linearGradient>
<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="clip"><rect width="${W}" height="${H}" rx="22"/></clipPath>
</defs>
<g clip-path="url(#clip)">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<circle class="blob1" cx="140" cy="60" r="300" fill="url(#b1)"/>
<circle class="blob2" cx="820" cy="400" r="320" fill="url(#b2)"/>
<rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#m)"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" stroke="${t.border}"/>

<circle class="pulse" cx="63" cy="57" r="4" fill="${t.mint}"/><circle cx="63" cy="57" r="4" fill="${t.mint}"/>
<text x="78" y="61.5" class="mono m" font-size="11.5" letter-spacing="1.6">BACKEND ENGINEER · BUILDING FOR THE AGENTIC WEB</text>

<g class="rise" style="animation-delay:.1s"><text x="52" y="166" class="serif t" font-size="96" letter-spacing="-1">${first}</text></g>
<g class="rise" style="animation-delay:.22s"><text x="52" y="250" class="serif" font-style="italic" font-size="96" letter-spacing="-1" fill="url(#name)">Sharma.</text></g>

<g class="rise" style="animation-delay:.36s">
<text x="56" y="298" class="mono m" font-size="13.5">I build the backends agents talk to:</text>
<text x="56" y="319" class="mono m" font-size="13.5">MCP servers, agent skills and APIs that hold.</text></g>

<text x="56" y="372" class="mono a" font-size="13">$ now</text>
${rotating}

<text x="512" y="70" class="mono f" font-size="10" letter-spacing="1.4">REQUEST PATH</text>
<text x="868" y="70" text-anchor="end" class="mono f" font-size="10" letter-spacing="1.4"><tspan fill="${t.amber}">● req</tspan>   <tspan fill="${t.mint}">● res</tspan></text>
${edgeSvg}${nodeSvg}${packets}
<text x="868" y="386" text-anchor="end" class="mono f" font-size="10.5" letter-spacing="1">GURUGRAM, IN</text>`;
  return svg(W, H, t, ['IS-R', 'IS-I', 'JBM-400', 'JBM-700'], body, {
    title: 'Kushagra Sharma: backend engineer building for the agentic web. MCP servers, agent skills and APIs.',
    css: rotCss,
  });
}

// ─── section title ────────────────────────────────────────────────────────────
function sectionTitle(t, num, title) {
  const W = 900, H = 60;
  const x = 40;
  const tw = measure(title, 'IS-R', 32);
  const body = `<text x="0" y="40" class="mono a" font-size="12" letter-spacing="1">${num}</text>
<text x="${x}" y="43" class="serif t" font-size="32">${esc(title)}</text>
<line x1="${x + tw + 18}" y1="36" x2="${W}" y2="36" stroke="${t.border}"/>`;
  return svg(W, H, t, ['IS-R', 'JBM-400'], body, { title: `${num} ${title}` });
}

// ─── project cards ────────────────────────────────────────────────────────────
const PROJECTS = [
  { slug: 'multi-model-chat', name: 'Multi-Model Chat', kicker: 'AI · NEXT.JS', lang: ['TypeScript', '#3178C6'],
    desc: 'Ask GPT, Claude, Gemini, DeepSeek and Perplexity at once. Streaming answers side by side, fork any reply into its own thread.' },
  { slug: 'stick-figure-skill', name: 'stick-reel', kicker: 'AGENT SKILL · HYPERFRAMES', lang: ['JavaScript', '#F1E05A'], glow: 'mint',
    desc: 'Story reels with real walk cycles and 48 poses. The model writes a validated JSON story; the engine animates it, so even small models look smooth.' },
  { slug: 'yt-explainer', name: 'yt-explainer', kicker: 'AGENT SKILL · CLAUDE CODE', lang: ['JavaScript', '#F1E05A'], glow: 'mint',
    desc: 'One sentence in Claude Code, one finished Hinglish YouTube video: research, script, voiceover, 2D animation, captions and upload pack.' },
  { slug: 'blazeblog-analytics', name: 'Golyzer', kicker: 'GO · DUCKDB', lang: ['Go', '#00ADD8'],
    desc: 'Privacy-first analytics microservice. No cookies, anonymous daily visitor IDs, DuckDB or MotherDuck storage, a tiny JS tracker.' },
];

function projectCard(t, p, stars) {
  const W = 440, H = 228;
  const lines = wrap(p.desc, W - 56, 'JBM-400', 12.5).slice(0, 4);
  const langW = measure(p.lang[0], 'JBM-400', 11.5);
  const body = `${bgCard(W, H, t, p.slug, { glow: p.glow, gx: W, gy: 0, gr: 300 })}
<text x="28" y="44" class="mono ${p.glow === 'mint' ? 'n' : 'a'}" font-size="10.5" letter-spacing="1.6">${esc(p.kicker)}</text>
<text x="28" y="88" class="serif t" font-size="36" letter-spacing="-.3">${esc(p.name)}</text>
<text x="${W - 28}" y="46" text-anchor="end" class="mono m" font-size="16">↗</text>
${lines.map((l, i) => `<text x="28" y="${120 + i * 19}" class="mono m" font-size="12.5">${esc(l)}</text>`).join('')}
<line x1="28" y1="${H - 44}" x2="${W - 28}" y2="${H - 44}" stroke="${t.border}"/>
<circle cx="33" cy="${H - 22}" r="4.5" fill="${p.lang[1]}"/>
<text x="44" y="${H - 18}" class="mono m" font-size="11.5">${p.lang[0]}</text>
${stars > 0 ? `${starPath(44 + langW + 22, H - 30, 14, t.amber)}
<text x="${44 + langW + 40}" y="${H - 18}" class="mono m" font-size="11.5">${stars}</text>` : ''}
<text x="${W - 28}" y="${H - 18}" text-anchor="end" class="mono f" font-size="11.5">${USER}/${p.slug}</text>`;
  return svg(W, H, t, ['IS-R', 'JBM-400'], body, { title: `${p.name}: ${p.desc}` });
}

function flagshipCard(t) {
  const W = 900, H = 284;
  const desc = 'Comment-to-DM, auto replies and AI answers across Instagram, Facebook, TikTok, Threads, X, Telegram and Discord. Official APIs only. Ships an MCP server and a ChatGPT app, so any agent can run it in plain words.';
  const lines = wrap(desc, 390, 'JBM-400', 12.5);
  const px = 470, py = 28, pw = 402, ph = H - 56;
  const term = [
    [`<tspan fill="${t.muted}">you   ›</tspan> DM everyone who comments "GUIDE"`, 0.4],
    [`<tspan fill="${t.muted}">agent ›</tspan> <tspan fill="${t.amber}">autodm.create_automation</tspan>({`, 1.3],
    [`          trigger: <tspan fill="${t.mint}">"comment:GUIDE"</tspan>,`, 1.7],
    [`          action:  <tspan fill="${t.mint}">"send_dm"</tspan>,`, 2.0],
    [`          reply:   <tspan fill="${t.mint}">"Check your DMs!"</tspan> })`, 2.3],
  ];
  const css = `.ln{animation:ln 9s infinite}
@keyframes ln{0%{opacity:0;transform:translateX(-4px)}4%{opacity:1;transform:none}88%{opacity:1}94%,100%{opacity:0}}`;
  const tLines = term.map(([s, d], i) => `<text x="${px + 20}" y="${py + 62 + i * 21}" class="mono t ln" font-size="11.5" style="animation-name:ln${i}" xml:space="preserve">${s}</text>`).join('');
  const keyframes = term.map(([, d], i) => {
    const s = (d / 9) * 100;
    return `@keyframes ln${i}{0%,${s.toFixed(1)}%{opacity:0}${(s + 3).toFixed(1)}%,90%{opacity:1}96%,100%{opacity:0}}`;
  }).join('');
  const body = `${bgCard(W, H, t, 'autodm', { gx: 0, gy: 0, gr: 420 })}
<text x="32" y="50" class="mono a" font-size="10.5" letter-spacing="1.6">FLAGSHIP · LIVE SAAS · MCP SERVER</text>
<text x="30" y="108" class="serif t" font-size="56" letter-spacing="-.6">AutoDM</text>
${lines.map((l, i) => `<text x="32" y="${142 + i * 19}" class="mono m" font-size="12.5">${esc(l)}</text>`).join('')}
<text x="32" y="${H - 28}" class="mono a" font-size="12.5" font-weight="700">autodm.live ↗</text>
<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${t.bg}" stroke="${t.border}"/>
<circle cx="${px + 18}" cy="${py + 18}" r="4" fill="${t.border}"/><circle cx="${px + 32}" cy="${py + 18}" r="4" fill="${t.border}"/><circle cx="${px + 46}" cy="${py + 18}" r="4" fill="${t.border}"/>
<text x="${px + pw - 16}" y="${py + 22}" text-anchor="end" class="mono f" font-size="10">mcp · api.autodm.live</text>
<line x1="${px}" y1="${py + 34}" x2="${px + pw}" y2="${py + 34}" stroke="${t.border}"/>
${tLines}
<g style="animation:ln5 9s infinite">${checkPath(px + 18, py + ph - 33, 15, t.mint)}<text x="${px + 40}" y="${py + ph - 21}" class="mono n" font-size="11.5">automation live · replies in under a second</text></g>`;
  return svg(W, H, t, ['IS-R', 'JBM-400', 'JBM-700'], body, {
    title: 'AutoDM: comment-to-DM and reply automation for 7 platforms, with an MCP server for agents. autodm.live',
    css: css + keyframes + `@keyframes ln5{0%,33%{opacity:0}36%,90%{opacity:1}96%,100%{opacity:0}}`,
  });
}

// ─── stack ────────────────────────────────────────────────────────────────────
const STACK = [
  ['agents', [['Claude Code', 'claude'], ['MCP', 'modelcontextprotocol'], ['Agent Skills', 'anthropic'], ['OpenAI', null], ['HyperFrames', null]]],
  ['languages', [['Go', 'go'], ['TypeScript', 'typescript'], ['Java', 'openjdk'], ['C++', 'cplusplus'], ['PHP', 'php'], ['Python', 'python']]],
  ['frameworks', [['NestJS', 'nestjs'], ['Spring Boot', 'springboot'], ['Laravel', 'laravel'], ['Next.js', 'nextdotjs'], ['Node.js', 'nodedotjs']]],
  ['data', [['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['MongoDB', 'mongodb'], ['Redis', 'redis'], ['Elasticsearch', 'elasticsearch'], ['DuckDB', 'duckdb']]],
  ['infra', [['Docker', 'docker'], ['Kubernetes', 'kubernetes'], ['AWS', null], ['GCP', 'googlecloud'], ['Cloudflare', 'cloudflare'], ['GH Actions', 'githubactions']]],
];

function stack(t) {
  const W = 900, rowH = 50, top = 26;
  const H = top * 2 + STACK.length * rowH - 10;
  let out = '';
  STACK.forEach(([label, items], r) => {
    const y = top + r * rowH;
    out += `<text x="28" y="${y + 21}" class="mono f" font-size="10.5" letter-spacing="1.6">${label.toUpperCase()}</text>`;
    let x = 150;
    items.forEach(([name, slug], i) => {
      const tw = measure(name, 'JBM-400', 12.5);
      const w = 14 + 16 + 9 + tw + 16;
      const glyph = slug && ICONS[slug]
        ? icon(slug, x + 14, y + 8, 16, iconColor(slug, t))
        : `<rect x="${x + 16}" y="${y + 12}" width="12" height="12" rx="3" fill="none" stroke="${label === 'agents' ? t.mint : t.amber}" stroke-width="1.6"/>`;
      out += `<g class="chip" style="animation-delay:${(r * 0.08 + i * 0.04).toFixed(2)}s"><rect x="${x}" y="${y}" width="${w}" height="32" rx="16" fill="${t.surface2}" stroke="${t.border}"/>${glyph}<text x="${x + 39}" y="${y + 20.5}" class="mono t" font-size="12.5">${esc(name)}</text></g>`;
      x += w + 8;
    });
  });
  const body = `${bgCard(W, H, t, 'stack', { glow: 'mint', gx: W, gy: H, gr: 380 })}${out}`;
  return svg(W, H, t, ['JBM-400'], body, {
    title: 'Stack. ' + STACK.map(([l, items]) => `${l}: ${items.map((i) => i[0]).join(', ')}`).join('. '),
    css: `.chip{animation:rise .6s cubic-bezier(.2,.7,.2,1) backwards}@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`,
  });
}

// ─── activity ─────────────────────────────────────────────────────────────────
function activity(t, d) {
  const W = 900, H = 372;
  const counts = d.weeks.flatMap((w) => w.contributionDays.map((x) => x.contributionCount)).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.8)];
  const level = (c) => (c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);

  const gx = 28, gy = 168, gap = 3, weeks = d.weeks.length;
  const cell = (W - 56 - (weeks - 1) * gap) / weeks;
  let cells = '';
  d.weeks.forEach((w, wi) => {
    const firstDow = new Date(w.contributionDays[0].date + 'T00:00:00Z').getUTCDay();
    w.contributionDays.forEach((day, di) => {
      const row = wi === 0 ? firstDow + di : di;
      cells += `<rect x="${(gx + wi * (cell + gap)).toFixed(2)}" y="${(gy + row * (cell + gap)).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" rx="2.5" fill="${t.heat[level(day.contributionCount)]}" class="c" style="animation-delay:${(wi * 0.012).toFixed(3)}s"><title>${day.date}: ${day.contributionCount}</title></rect>`;
    });
  });
  const gridBottom = gy + 7 * (cell + gap) - gap;

  // month labels
  let months = '', lastMonth = -1;
  d.weeks.forEach((w, wi) => {
    const m = new Date(w.contributionDays[0].date + 'T00:00:00Z').getUTCMonth();
    if (m !== lastMonth && wi < weeks - 2) {
      if (lastMonth !== -1 || w.contributionDays[0].date.endsWith('-01') || wi > 0) {
        months += `<text x="${(gx + wi * (cell + gap)).toFixed(1)}" y="${gy - 8}" class="mono f" font-size="9.5">${'JanFebMarAprMayJunJulAugSepOctNovDec'.substr(m * 3, 3)}</text>`;
      }
      lastMonth = m;
    }
  });

  const stats = [
    ['COMMITS', fmt(d.commits), 'last 12 months'],
    ['PULL REQUESTS', fmt(d.prsAllTime), `${fmt(d.prs)} this year`],
    ['ACTIVE DAYS', fmt(d.activeDays), `${d.current ? d.current + 'd streak now' : 'of 365'}`],
    ['LONGEST RUN', `${d.longest}d`, 'days in a row'],
  ];
  const statSvg = stats.map(([l, v, s], i) => {
    const x = 400 + i * 124;
    return `<text x="${x}" y="64" class="mono f" font-size="10" letter-spacing="1.4">${l}</text>
<text x="${x}" y="104" class="serif t" font-size="38">${esc(v)}</text>
<text x="${x}" y="126" class="mono m" font-size="10.5">${esc(s)}</text>`;
  }).join('');

  // languages bar
  const by = gridBottom + 34, bw = W - 56;
  let bx = 28, bar = '', legend = '', lx = 28;
  d.langs.forEach((l) => {
    const w = (l.pct / 100) * bw;
    const col = l.color || t.faint;
    bar += `<rect x="${bx.toFixed(2)}" y="${by}" width="${Math.max(0, w - 2).toFixed(2)}" height="8" fill="${col}"/>`;
    bx += w;
    const label = `${l.name} ${l.pct.toFixed(1)}%`;
    legend += `<circle cx="${lx + 4}" cy="${by + 30}" r="4" fill="${col}"/><text x="${lx + 13}" y="${by + 34}" class="mono m" font-size="11">${esc(l.name)} <tspan class="f">${l.pct.toFixed(1)}%</tspan></text>`;
    lx += 13 + measure(label, 'JBM-400', 11) + 22;
  });
  const updated = new Date().toISOString().slice(0, 10);
  const contribW = measure(fmt(d.contributions), 'IS-R', 72);

  const body = `${bgCard(W, H, t, 'act', { gx: 0, gy: 0, gr: 420 })}
<text x="28" y="44" class="mono a" font-size="10.5" letter-spacing="1.6">ACTIVITY · LAST 12 MONTHS</text>
<text x="26" y="118" class="serif t" font-size="76" letter-spacing="-1.5">${fmt(d.contributions)}</text>
<text x="${26 + contribW + 6}" y="117" class="mono m" font-size="12">contributions</text>
<text x="28" y="146" class="mono f" font-size="10.5">${fmt(d.totalStars)} stars · ${d.repoCount} public repos · updated ${updated}</text>
${statSvg}
${months}
${cells}
<defs><clipPath id="barclip"><rect x="28" y="${by}" width="${bw}" height="8" rx="4"/></clipPath></defs>
<g clip-path="url(#barclip)">${bar}</g>
${legend}`;
  return svg(W, Math.round(by + 52), t, ['IS-R', 'JBM-400'], body, {
    title: `${d.contributions} contributions in the last year, ${d.commits} commits, ${d.prsAllTime} pull requests, ${d.activeDays} active days, longest streak ${d.longest} days. Languages: ${d.langs.map((l) => `${l.name} ${l.pct.toFixed(0)}%`).join(', ')}.`,
    css: `.c{animation:pop .5s ease-out backwards}@keyframes pop{from{opacity:0}to{opacity:1}}`,
  });
}

// ─── contact buttons ──────────────────────────────────────────────────────────
function button(t, label, glyph) {
  const tw = measure(label, 'JBM-400', 13);
  const W = Math.round(18 + 18 + 10 + tw + 20), H = 44;
  const body = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" fill="${t.surface}" stroke="${t.border}"/>
${glyph(18, 13, 18)}
<text x="46" y="27" class="mono t" font-size="13">${esc(label)}</text>`;
  return svg(W, H, t, ['JBM-400'], body, { title: label });
}

// ─── main ─────────────────────────────────────────────────────────────────────
const data = await loadData();
mkdirSync(ASSETS, { recursive: true });
const write = (name, content) => writeFileSync(join(ASSETS, name), content);

for (const [mode, t] of Object.entries(THEMES)) {
  write(`hero-${mode}.svg`, hero(t));
  write(`autodm-${mode}.svg`, flagshipCard(t));
  for (const p of PROJECTS) write(`card-${p.slug}-${mode}.svg`, projectCard(t, p, data.stars[p.slug] ?? 0));
  write(`stack-${mode}.svg`, stack(t));
  write(`activity-${mode}.svg`, activity(t, data));
  [['01', 'Selected work'], ['02', 'For agents'], ['03', 'Stack'], ['04', 'Activity'], ['05', 'Say hello']].forEach(([n, title]) =>
    write(`section-${n}-${mode}.svg`, sectionTitle(t, n, title)));
  write(`btn-linkedin-${mode}.svg`, button(t, 'LinkedIn', (x, y, s) => linkedinGlyph(x, y, s, t.text, t.surface)));
  write(`btn-x-${mode}.svg`, button(t, '@i_kushagra', (x, y, s) => icon('x', x, y, s, t.text)));
  write(`btn-email-${mode}.svg`, button(t, 'Email', (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 24})" stroke="${t.text}" stroke-width="2" fill="none" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></g>`));
  write(`btn-autodm-${mode}.svg`, button(t, 'autodm.live', (x, y, s) => `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2 - 2}" fill="${t.amber}"/><circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 5}" fill="${t.surface}"/>`));
}
writeFileSync(join(ROOT, 'stats.json'), JSON.stringify({
  updated: new Date().toISOString(), contributions_last_year: data.contributions, commits_last_year: data.commits,
  pull_requests_total: data.prsAllTime, stars_total: data.totalStars, public_repos: data.repoCount,
  streak_current_days: data.current, active_days: data.activeDays, streak_longest_days: data.longest,
  languages: data.langs.map((l) => ({ name: l.name, percent: +l.pct.toFixed(1) })),
}, null, 2) + '\n');
console.log('built', { contributions: data.contributions, commits: data.commits, stars: data.totalStars, langs: data.langs.map((l) => l.name) });
