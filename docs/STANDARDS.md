# Standards

Coding standards and best practices for this project.

## General
- Keep source code in `/src` and tests in `/docs/tests`.
- Keep changes small and focused, and trace them to an intent file, `/docs/changes/<name>/intent.md`.
- Never commit secrets.
- Add or update tests with each behavior change.

## Language and framework conventions
React with TypeScript (see [TECH_STACK.md](TECH_STACK.md)). Detailed conventions TBD.

## npm run check
`npm run check` runs all of these and fails if any of them fails:

- Prettier and ESLint, using the recommended TypeScript, React Hooks and accessibility rules
- A maximum cyclomatic complexity of 15 per function, using ESLint's `complexity` rule
- `tsc`
- gitleaks across the repo, allowing the git-ignored `.env`
- `npm test`, with unit test coverage of at least 80%
- The end-to-end tests (Playwright)

`npm run check:quick` runs the same checks without the end-to-end tests. `npm run format` fixes the formatting.

Fix what the checks find without weakening any rule. If a rule doesn't suit this project, ask first. Run the full `npm run check` before declaring a task done.

## CI (GitHub Actions)
CI runs `npm run check:quick`, which leaves out the end-to-end tests and installs no end-to-end dependencies.
