# Status

Current progress and issues. Every item states which AI SDLC stage it is in: **Plan, Design, Build, Test, Deploy or Monitor**.

## Items

| Item | Stage | State | Notes |
| --- | --- | --- | --- |
| Define the MVP | Plan | Done | [changes/mvp/intent.md](changes/mvp/intent.md): read-only board for public GitHub repos; no editing, private repos, accounts or backend |
| Choose the tech stack | Plan | Done | [TECH_STACK.md](TECH_STACK.md): React, TypeScript, Vite, Claude Haiku 5.5, local storage, GitHub Pages |
| Set coding standards and review policy | Plan | Done | [STANDARDS.md](STANDARDS.md), [REVIEW.md](REVIEW.md); language conventions still TBD |
| Set branding guidelines | Design | Done | [BRANDING.md](BRANDING.md): colors, stage colors and icons, dark mode by default; logo still TBD |
| Choose the desktop board design | Design | Done | [07 Pipeline](mockups/07-pipeline.html); phones use stage tabs instead of the pipeline header |
| Write the MVP specs | Design | Done | [spec.md](spec.md) and [specs/](specs/) |
| Write the MVP build plan | Build | Done | [changes/mvp/plan.md](changes/mvp/plan.md); approved |
| MVP UI mockups | Design | Done | [mockups/](mockups/README.md); 07 is the chosen design, 01 to 05 show behavior and layout |
| Secret scanning before push (gitleaks) | Build | Done | `.githooks/pre-push`; enable in each clone, see [README](../README.md#secret-scanning) |
| Set up `npm run check`, `check:quick`, `format` and CI | Build | Done | See [STANDARDS.md](STANDARDS.md#npm-run-check); passes locally and in CI |
| Build the MVP website | Build | Done | React app in `/src/web`, merged to `main` |
| Check AI reading accuracy | Test | Done | 20 of 20 [trial](tests/accuracy/run.ts) runs passed, median 4.7s on this file, slowest 10.5s; one real load in the built app took 7.5s |
| Test on devices | Test | Done | `ui-check` and `reviewer` findings fixed; tested on phones, and the published site checked |
| Publish to GitHub Pages | Deploy | Done | Live at [dvitter.github.io/aisdlc-kanban](https://dvitter.github.io/aisdlc-kanban/) |
| Define the MVP tweaks | Plan | Done | [changes/mvp-tweaks/intent.md](changes/mvp-tweaks/intent.md): click outside to close popups, central Update spinner, one tile per story |
| Write the MVP tweaks build plan | Build | Done | [changes/mvp-tweaks/plan.md](changes/mvp-tweaks/plan.md); approved |
| Write the MVP tweaks specs | Design | Done | [spec.md](spec.md) and [specs/](specs/); approved |
| Close popups on an outside click | Test | In progress | On branch `close-popups`; awaiting review and a check on real phones |

## Issues

| Issue | Stage | State | Notes |
| --- | --- | --- | --- |
| ESLint 9 is no longer supported | Build | Done | Upgraded to ESLint 10, with a `package.json` override for `eslint-plugin-jsx-a11y`, which does not list 10 yet; remove it when it does. TypeScript is still held at 6 for `typescript-eslint` |
| API key storage is shared with other Pages sites | Deploy | Done | Closed, not changed: this is a test site and no other sites are hosted on its GitHub Pages domain. Revisit if one is added |
| Key dialog tab order runs bottom to top on phones | Test | Done | Closed as tested |
| Recent URL arrow may open the phone keyboard | Test | Done | Closed as tested |
| Closing the key dialog can move focus to the header | Test | Done | Closed as tested |
