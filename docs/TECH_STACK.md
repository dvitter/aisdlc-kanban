# Tech Stack

The MVP is a single responsive React website written in TypeScript, with its source in `/src/web`. It runs entirely in the browser.

## Application

| Area | Technology |
| --- | --- |
| Frontend | React with TypeScript |
| Styling | Colors defined once as CSS custom properties; system font stack |
| Icons | Lucide (`lucide-react`) |
| Backend | None for the MVP |
| Database | None for the MVP |
| Browser storage | Local storage (not cookies) for recent repo URLs, saved boards, the API key and the light or dark mode choice |
| Accounts and sign-in | None for the MVP |
| AI | Claude API (Claude Haiku 5.5, `claude-haiku-5-5`), called directly from the browser with the user's own key, using the official TypeScript SDK (`@anthropic-ai/sdk`) |
| Data validation | Zod (`zod`), for AI replies, GitHub responses and saved data |
| External APIs | GitHub REST API (public repos, no sign-in) |
| Supported browsers | Current Chrome, Edge, Firefox and Safari, including Safari on iOS and Chrome on Android |

## Build, test and deploy

| Area | Technology |
| --- | --- |
| Build | Vite with `@vitejs/plugin-react`, with npm as the package manager |
| Type definitions | `@types/react`, `@types/react-dom`, `@types/node` |
| Unit and component tests | Vitest with React Testing Library (including its `@testing-library/dom` peer, `@testing-library/user-event` and `@testing-library/jest-dom`) and jsdom; at least 80% coverage (`@vitest/coverage-v8`) |
| End-to-end tests | Playwright |
| Browser checks by agents | Playwright MCP (`.mcp.json`) |
| Code checks | Prettier, ESLint (`typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` and the `complexity` rule, maximum 15) and `tsc` |
| Secret scanning | gitleaks, in a `pre-push` hook and in `npm run check` |
| CI/CD | GitHub Actions, running `npm run check:quick` |
| Hosting | GitHub Pages, under `/aisdlc-kanban/`, with a content security policy that limits connections to the site, `api.github.com` and `api.anthropic.com` |

See [STANDARDS.md](STANDARDS.md#npm-run-check) for the checks, [BRANDING.md](BRANDING.md) for styling and the [MVP intent](changes/mvp/intent.md) for behavior.
