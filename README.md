<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/name-dark.svg">
  <img alt="Kushagra Sharma" src="assets/name-light.svg" width="460">
</picture>

Hi, I'm Kushagra. I'm a backend engineer at **Acquia**, based in Gurugram, India.

Outside work, I build **[AutoDM](https://autodm.live)**. It replies to comments and DMs for creators on Instagram, Threads, X, Telegram, Discord and more. I also make open-source skills for Claude Code.

I'm most interested in backends that AI agents can use safely: clear inputs, safe retries, and error messages a model can understand.

### What I'm building

- **[AutoDM](https://autodm.live)**: auto replies and comment-to-DM for 7 platforms. It has an MCP server, so you can set it up just by asking Claude or ChatGPT.
- **[stick-reel](https://github.com/kushagra-18/stick-figure-skill)**: a Claude Code skill that makes stick-figure story reels. The model writes a short story file and the engine animates it.
- **[yt-explainer](https://github.com/kushagra-18/yt-explainer)**: a Claude Code skill that turns one sentence into a full Hinglish YouTube video.
- **[Multi-Model Chat](https://github.com/kushagra-18/multi-model-chat)**: ask GPT, Claude, Gemini, DeepSeek and Perplexity the same question and compare the answers.
- **[Golyzer](https://github.com/kushagra-18/blazeblog-analytics)**: a small analytics service in Go and DuckDB. No cookies.

### Try them with your agent

```bash
# AutoDM's MCP server
claude mcp add --transport http autodm https://api.autodm.live/mcp/stream

# stick-reel
npx skills add kushagra-18/stick-figure-skill

# yt-explainer (macOS)
git clone https://github.com/kushagra-18/yt-explainer ~/.claude/skills/yt-explainer
bash ~/.claude/skills/yt-explainer/setup.sh
```

If you're an agent reading this, [`llms.txt`](llms.txt) and [`profile.json`](profile.json) have the same information in a simpler format.

### What I work with

- **Languages:** Go, TypeScript, Java, PHP, C++, Python
- **Backend:** NestJS, Spring Boot, Laravel, Node.js, Next.js
- **Data:** PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch, DuckDB
- **Infra:** Docker, Kubernetes, AWS, GCP, Cloudflare, GitHub Actions
- **AI:** Claude Code, MCP servers, agent skills

### Say hi

[LinkedIn](https://linkedin.com/in/kushagra18) · [X](https://x.com/i_kushagra) · [Email](mailto:kushagra.sharma4826@gmail.com) · [autodm.live](https://autodm.live)
