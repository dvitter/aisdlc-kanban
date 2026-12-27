# Status

Current progress and issues. Every item states which AI SDLC stage it is in: **Plan, Design, Build, Test, Deploy or Monitor**.

## Items

| Item | Stage | State | Notes |
| --- | --- | --- | --- |
| Define the MVP | Plan | Done | [intents/mvp.md](intents/mvp.md): read-only board for public GitHub repos; no editing, private repos, accounts or backend |
| Choose the tech stack | Plan | Done | [TECH_STACK.md](TECH_STACK.md): React, TypeScript, Vite, Claude Haiku 5.5, local storage, GitHub Pages |
| Set coding standards and review policy | Plan | Done | [STANDARDS.md](STANDARDS.md), [REVIEW.md](REVIEW.md); language conventions still TBD |
| Set branding guidelines | Design | Done | [BRANDING.md](BRANDING.md): colors, stage colors and icons, dark mode by default; logo still TBD |
| Choose the desktop board design | Design | Done | [07 Pipeline](mockups/07-pipeline.html); phones use stage tabs instead of the pipeline header |
| Write the MVP specs | Design | In progress | [spec.md](spec.md) and [specs/](specs/); drafted, proposed items awaiting review |
| Write the MVP build plan | Build | Done | [plans/mvp.md](plans/mvp.md); approved |
| MVP UI mockups | Design | In progress | [mockups/](mockups/README.md); screens 01 to 05 not yet restyled to match 07 |
| Secret scanning before push (gitleaks) | Build | Done | `.githooks/pre-push`; enable in each clone, see [README](../README.md#setup) |
| Set up `npm run check`, `check:quick`, `format` and CI | Build | Not started | See [STANDARDS.md](STANDARDS.md#npm-run-check); add `npm run check` to AGENTS.md once it works |
| Build the MVP website | Build | Not started | React app in `/src/web` |
| Check AI reading accuracy | Test | Not started | Claude Haiku 5.5 against this file and [test cases](tests/fixtures/status-cases.md), over several runs |
| Publish to GitHub Pages | Deploy | Not started | |

## Issues

| Issue | Stage | State | Notes |
| --- | --- | --- | --- |
| None yet | | | |
