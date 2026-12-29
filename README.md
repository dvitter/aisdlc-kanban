# AI-SDLC Kanban

A website that shows where a project's work stands across the AI SDLC stages. Point it at a public GitHub repo and it reads the repo's `STATUS.md` and lays out each story and issue on a Kanban board. It works in desktop and mobile browsers.

**Status:** the MVP is [live](https://dvitter.github.io/aisdlc-kanban/). AI reading passed its accuracy trial, and it has been tested on phones. See [STATUS.md](docs/STATUS.md).

![Mockup of the desktop board](docs/mockups/07-pipeline.png)

*Design mockup of the desktop board.*

## MVP overview

### How it works
1. Enter a GitHub repo URL, or pick one of the last 10 you used, and select Update.
2. The app looks for `docs/STATUS.md`, then `STATUS.md` in the root, then anywhere else in the repo.
3. Claude (Haiku 5.5) reads the file, in any format.
4. The stories and issues appear as cards on the board.

### The board
- Six columns: Plan, Design, Build, Test, Deploy and Monitor, under a pipeline header with a card count for each stage.
- Items that are done move to a Completed column, which is hidden until you show it.
- Each card shows its title and state, and marks issues and blocked work. Tap a card for its stage, notes and links.
- On phones, stage tabs replace the pipeline header. Swipe between stages and scroll through cards.
- Dark mode by default, with a light mode. Your choice is remembered.
- The last board is saved in the browser and shown when you return, with the time it was loaded.

### What you need
- A public GitHub repo with a `STATUS.md` file.
- Your own [Claude API key](#your-claude-api-key). Without one, a first visit shows a sample board.

## Your Claude API key

### Why it is needed
A `STATUS.md` file can be written in any format, so a large language model (LLM) reads it and picks out the stories and issues to show on the board. The app uses your own Claude API key to ask Claude to do that each time you select Update.

### What happens to your key
AI-SDLC Kanban has no backend, database or accounts, so **your key is never stored or saved by this project**. When you enter it in the app, it is kept in your own browser's local storage so that you don't have to type it again. It is sent only to the Claude API, and you can remove it at any time with the key button. Anything that can run script on the page could read local storage, so use a key with a spending limit.

Recent URLs and saved boards also stay in your browser. The contents of the `STATUS.md` being read are sent to the Claude API.

### Cost
The app uses Claude Haiku 5.5 (`claude-haiku-5-5`), a low-cost model. Reading a typical status file costs a fraction of a US cent. See [Claude pricing](https://claude.com/pricing) for current rates.

### Getting a key
1. Sign in to the [Claude Console](https://platform.claude.com/).
2. Add credit under [Billing](https://platform.claude.com/settings/billing). API use is billed separately from a Claude Pro subscription, which does not include it.
3. Create a key under [API keys](https://platform.claude.com/settings/keys), in the same organization as the credit.

### Not in the MVP
Editing stories, private repos, user accounts and a backend.

## Documentation

| Document | Contents |
| --- | --- |
| [MVP intent](docs/changes/mvp/intent.md) | What the MVP does and when it is done |
| [Mockups](docs/mockups/README.md) | Screen designs |
| [Tech stack](docs/TECH_STACK.md) | Technologies used |
| [Standards](docs/STANDARDS.md) | Coding standards and checks |
| [Branding](docs/BRANDING.md) | Colors, typography and layout |
| [Status](docs/STATUS.md) | Progress and issues by stage |

## Run it locally

You need [Git](https://git-scm.com/), [Node](https://nodejs.org/) 24 or later and your own [Claude API key](#your-claude-api-key).

1. Get the code and install the dependencies:

   ```sh
   git clone https://github.com/dvitter/aisdlc-kanban.git
   cd aisdlc-kanban
   npm ci
   ```

2. Create a file named `.env` in the repo's root folder, containing your key:

   ```
   ANTHROPIC_API_KEY=your-key-here
   ```

   Git ignores this file. Never commit it or share it.

3. Start the app:

   ```sh
   npm run dev
   ```

4. Open http://localhost:5173. Paste your key into the dialog that appears (or select the key button), enter a repo URL and select Update.

The website doesn't read `.env`: it only uses the key you enter in the browser. The `.env` file is for the [accuracy trial](#ai-reading-accuracy-trial), which runs outside the browser.

In Claude Code, `/run-kanban` starts the app and `/stop-kanban` stops it. Otherwise, press Ctrl+C to stop it.

## Development

### Checks

`npm run check` runs formatting, lint, types, gitleaks, unit tests and end-to-end tests. It needs gitleaks installed (below) and the Playwright browsers: `npx playwright install chromium webkit`.

### AI reading accuracy trial

With your key in [.env](#run-it-locally), run `node --env-file=.env docs/tests/accuracy/run.ts`. It checks how accurately Claude reads two sample status files, and makes 20 Claude API calls on your account.

### Publishing

A push to `main` runs the checks and publishes to GitHub Pages. In the repo's settings, set Pages to deploy from GitHub Actions.

### Secret scanning

A `pre-push` hook runs [gitleaks](https://github.com/gitleaks/gitleaks) on the commits being pushed and blocks the push if it finds a secret. Set it up once in each clone:

1. Install gitleaks (Windows: `winget install Gitleaks.Gitleaks`, macOS: `brew install gitleaks`).
2. Enable the hooks: `git config core.hooksPath .githooks`

If gitleaks reports a real secret, remove it from the unpushed commits (deleting it in a new commit is not enough) and rotate it. For a false positive, add the finding's fingerprint to `.gitleaksignore`.
