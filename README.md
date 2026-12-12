<div>
<a href="https://github.com/kushagra-18"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img alt="Kushagra Sharma: backend engineer building for the agentic web. MCP servers, agent skills and APIs that hold." src="assets/hero-light.svg" width="100%">
</picture></a>
</div>

<p align="center"><sub><b>Humans</b>, scroll on. <b>Agents</b>, start at <a href="llms.txt"><code>llms.txt</code></a> or <a href="profile.json"><code>profile.json</code></a>.</sub></p>

I'm Kushagra, a backend engineer in Gurugram. I spend my days engineering backends at **Acquia**, and the rest of my time building **[AutoDM](https://autodm.live)** and open-source **agent skills**.

My bet is that the next wave of users won't click buttons. They'll be agents calling tools. So I build backends that are as pleasant for an LLM to call as for a person: typed contracts, idempotent writes, honest errors, and an MCP server next to the API.

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-01-dark.svg">
  <img alt="01 Selected work" src="assets/section-01-light.svg" width="100%">
</picture>

<div>
<a href="https://autodm.live"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/autodm-dark.svg">
  <img alt="AutoDM: comment-to-DM, auto replies and AI answers across Instagram, Facebook, TikTok, Threads, X, Telegram and Discord. Ships an MCP server and a ChatGPT app." src="assets/autodm-light.svg" width="100%">
</picture></a>
</div>

<p>
<a href="https://github.com/kushagra-18/multi-model-chat"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/card-multi-model-chat-dark.svg">
  <img alt="Multi-Model Chat: ask GPT, Claude, Gemini, DeepSeek and Perplexity at once" src="assets/card-multi-model-chat-light.svg" width="49%">
</picture></a>
<a href="https://github.com/kushagra-18/stick-figure-skill"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/card-stick-figure-skill-dark.svg">
  <img alt="stick-reel: an agent skill for smooth stick-figure story reels" src="assets/card-stick-figure-skill-light.svg" width="49%">
</picture></a>
<a href="https://github.com/kushagra-18/yt-explainer"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/card-yt-explainer-dark.svg">
  <img alt="yt-explainer: one sentence in Claude Code, one finished Hinglish YouTube video" src="assets/card-yt-explainer-light.svg" width="49%">
</picture></a>
<a href="https://github.com/kushagra-18/blazeblog-analytics"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/card-blazeblog-analytics-dark.svg">
  <img alt="Golyzer: privacy-first analytics microservice in Go and DuckDB" src="assets/card-blazeblog-analytics-light.svg" width="49%">
</picture></a>
</p>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-02-dark.svg">
  <img alt="02 For agents" src="assets/section-02-light.svg" width="100%">
</picture>

> [!TIP]
> **This profile is agent-ready.** It ships an [`llms.txt`](llms.txt), a structured [`profile.json`](profile.json), live numbers in [`stats.json`](stats.json) and an [`AGENTS.md`](AGENTS.md). Every image on this page is generated from GitHub data by [`scripts/build.mjs`](scripts/build.mjs).

**Give your agent my tools**

```bash
# AutoDM MCP server: comment-to-DM and reply automation across 7 platforms
claude mcp add --transport http autodm https://api.autodm.live/mcp/stream

# stick-reel: smooth stick-figure story reels (Claude Code, Codex, Gemini CLI, opencode)
npx skills add kushagra-18/stick-figure-skill

# yt-explainer: one sentence in, a finished Hinglish YouTube video out (macOS)
git clone https://github.com/kushagra-18/yt-explainer ~/.claude/skills/yt-explainer \
  && bash ~/.claude/skills/yt-explainer/setup.sh
```

**How I build for agents**

- **Tools, not just endpoints.** Every API gets an MCP surface with typed inputs and descriptions written for a model to read.
- **Safe to retry.** Idempotent writes, dry runs before side effects (AutoDM's agents can `validate_flow` and `simulate_flow` first), and errors an LLM can act on.
- **Creative models, deterministic engines.** In my skills the model writes a validated JSON spec and code does the rendering, so small models get big-model results.

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-03-dark.svg">
  <img alt="03 Stack" src="assets/section-03-light.svg" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/stack-dark.svg">
  <img alt="Agents: Claude Code, MCP, Agent Skills, OpenAI, HyperFrames. Languages: Go, TypeScript, Java, C++, PHP, Python. Frameworks: NestJS, Spring Boot, Laravel, Next.js, Node.js. Data: PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch, DuckDB. Infra: Docker, Kubernetes, AWS, GCP, Cloudflare, GitHub Actions." src="assets/stack-light.svg" width="100%">
</picture>

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-04-dark.svg">
  <img alt="04 Activity" src="assets/section-04-light.svg" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/activity-dark.svg">
  <img alt="GitHub activity over the last 12 months: contributions, commits, pull requests, a contribution heatmap and top languages. Exact numbers are in stats.json." src="assets/activity-light.svg" width="100%">
</picture>

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-05-dark.svg">
  <img alt="05 Say hello" src="assets/section-05-light.svg" width="100%">
</picture>

<p>
<a href="https://linkedin.com/in/kushagra18"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/btn-linkedin-dark.svg"><img alt="LinkedIn" src="assets/btn-linkedin-light.svg" height="44"></picture></a>
<a href="https://x.com/i_kushagra"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/btn-x-dark.svg"><img alt="X: @i_kushagra" src="assets/btn-x-light.svg" height="44"></picture></a>
<a href="mailto:kushagra.sharma4826@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/btn-email-dark.svg"><img alt="Email: kushagra.sharma4826@gmail.com" src="assets/btn-email-light.svg" height="44"></picture></a>
<a href="https://autodm.live"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/btn-autodm-dark.svg"><img alt="autodm.live" src="assets/btn-autodm-light.svg" height="44"></picture></a>
</p>

<br>

<p align="center"><img alt="Profile views" src="https://komarev.com/ghpvc/?username=kushagra-18&style=flat-square&color=FFB547&label=profile+views"></p>
<p align="center"><sub>Every visual here is generated by <a href="scripts/build.mjs"><code>scripts/build.mjs</code></a> and refreshed daily by GitHub Actions.</sub>
</p>
