# Tech Stack

The MVP is a single React website written in TypeScript.

| Area | Technology |
| --- | --- |
| Frontend | React with TypeScript |
| Backend | None for the MVP |
| Database | None for the MVP; browser local storage |
| AI | Claude API (Claude Haiku 5.5, `claude-haiku-5-5`), called from the browser with the user's own key |
| External APIs | GitHub REST API (public repos, no sign-in) |
| Cloud | GitHub Pages for hosting |
| Testing | Playwright MCP (`.mcp.json`); Vitest for unit tests, Playwright for end-to-end tests |
| CI/CD | GitHub Actions (see [STANDARDS.md](STANDARDS.md#ci-github-actions)) |
| Build | Vite, with npm as the package manager |
| Icons | Lucide |
