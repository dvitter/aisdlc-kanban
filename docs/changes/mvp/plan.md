# MVP build plan

Builds the [MVP intent](intent.md) as described in the [spec](../../spec.md).

## Layout
`package.json` and config files sit at the repo root, so `npm run check` covers the whole repo. Vite's root is `src/web`.

```
src/web/
  index.html
  main.tsx, App.tsx
  components/   header, URL combobox, pipeline, tabs, column, card, dialogs, messages
  github/       URL parsing, finding and fetching STATUS.md
  ai/           Claude request, schema, validation
  board/        grouping items into columns, safe links
  storage/      local storage
  sample/       sample board data
  styles/       CSS custom properties and layout
docs/tests/
  unit/         Vitest
  e2e/          Playwright
  fixtures/     sample files and expected results
```

Logic outside `components/` has no React code, so it can be tested on its own.

## Dependencies
Use only those listed in [TECH_STACK.md](../../TECH_STACK.md), as [REVIEW.md](../../REVIEW.md) requires.

## Steps
Each step is one branch with its tests, reviewed before merging.

| Step | Work | Specs | Done when |
| --- | --- | --- | --- |
| 1. Setup | Vite, React and TypeScript project; Prettier, ESLint, `tsc`, Vitest, Playwright, gitleaks; `check`, `check:quick` and `format`; GitHub Actions, which installs gitleaks; add `npm run check` to AGENTS.md | [STANDARDS](../../STANDARDS.md#npm-run-check) | `npm run check` and CI pass on an empty app |
| 2. Accuracy trial | Write the schema, item types, prompt and request in `src/web/ai/`, and a small script that runs that code 10 times each on this repo's STATUS.md and the [test cases](../../tests/fixtures/status-cases.md), with timings. Node runs the script directly, so these files import each other with `.ts` extensions; the key comes from the git-ignored `.env` (`node --env-file=.env`) | [AI reading](../../specs/ai-reading.md) | Results are accurate and fast enough, or the model, effort or prompt is changed |
| 3. Shell and board | Theme, header, pipeline, columns, cards, details dialog, completed toggle, phone tabs and swipe, all from the sample data | [Board](../../specs/board.md), [Appearance](../../specs/appearance.md) | The sample board matches mockup 07 at desktop width; tablet and 360px follow [BRANDING](../../BRANDING.md#board) and the [Board spec](../../specs/board.md#screen-sizes) |
| 4. Repo input and storage | URL parsing, combobox, recent and selected URL, saved boards, theme choice | [Repository input](../../specs/repo-input.md), [Storage](../../specs/storage.md) | Choices survive a reload; corrupt and blocked storage are tested |
| 5. GitHub | Repo check and search order, size limit, error cases | [Finding STATUS.md](../../specs/status-file.md) | Each search step and failure is tested with mocked responses |
| 6. Claude | Key dialog, request, validation, safe links | [API key](../../specs/api-key.md), [AI reading](../../specs/ai-reading.md) | A real load works by hand; tests use mocked responses |
| 7. Whole flow and errors | Join the parts; loading, timeout, cancel, every message, error boundary | [Messages](../../specs/messages.md) | End-to-end tests cover first visit, load, reload and each error |
| 8. Test on devices | Accuracy check, 15-second target, iOS Safari and Android Chrome, keyboard and contrast, `ui-check` and `reviewer` agents | All | Every "Done when" item in the intent passes |
| 9. Deploy | GitHub Pages workflow, base path `/aisdlc-kanban/`, content security policy limiting connections to the site, `api.github.com` and `api.anthropic.com` **(proposed)** | [TECH_STACK](../../TECH_STACK.md) | The published site loads this repo's board |

Step 5 can be built any time after step 1. Steps 3, 4 and 6 use the item types from step 2, so they follow it. Step 2 comes early because it carries the most risk; it needs an API key.

## Testing
- Unit and component tests mock GitHub and Claude. No test uses the real network or a real key.
- The accuracy trial is run by hand and is not part of `npm run check`.
- Coverage is at least 80%.

## Risks
| Risk | Response |
| --- | --- |
| AI results vary between runs | Strict schema, accuracy trial first, repeat in step 8 |
| Loads take over 15 seconds | Time them in step 2; use low effort and limit file size |
| GitHub's 60 requests an hour is used up in testing | Mock GitHub in tests; show the reset time |
| The key in local storage is read by injected script | Plain-text rendering, safe links only, few dependencies, content security policy |
| Swipe behaves differently on iOS and Android | CSS scroll snap, checked on real devices |
