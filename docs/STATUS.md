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
| Set up `npm run check`, `check:quick`, `format` and CI | Build | In progress | See [STANDARDS.md](STANDARDS.md#npm-run-check); checks pass locally, CI has not run because nothing is pushed |
| Build the MVP website | Build | In progress | Plan steps 1 to 7 built in `/src/web` on local branches; a person still has to review and merge them |
| Check AI reading accuracy | Test | Blocked | Needs API credit on the Claude account; the [trial script](tests/accuracy/run.ts) and [test cases](tests/fixtures/status-cases.md) are ready. Also covers the 15-second target and a real load by hand |
| Test on devices | Test | In progress | `ui-check` and `reviewer` findings fixed; iOS Safari and Android Chrome not yet tried on real devices |
| Publish to GitHub Pages | Deploy | In progress | Workflow and security policy ready; needs the merge to `main` and Pages set to deploy from GitHub Actions |

## Issues

| Issue | Stage | State | Notes |
| --- | --- | --- | --- |
| ESLint 9 is no longer supported | Build | Blocked | `eslint-plugin-jsx-a11y` does not support ESLint 10 yet; TypeScript is also held at 6 for `typescript-eslint` |
