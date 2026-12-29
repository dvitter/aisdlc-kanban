# Review policy

Every change is reviewed against this policy before it merges. The reviewer reports its findings and doesn't change any code.

## Passes

Make a separate pass over every change for each of these:

- **Bugs:** the code does what it's meant to, including when something goes wrong.
- **Security:** no secrets or personal data are exposed, and nobody can do what they shouldn't.
- **Matches the intent, spec and plan:** the change does what its intent file (docs/changes/<name>/intent.md), docs/spec.md, the area files in docs/specs/ it touches and its build plan (plan.md in the same folder) say, with nothing missing and nothing extra. Flag any code or behavior that the specs don't describe, so the spec is updated or the code is removed. Also check that the area files the change affects, and docs/spec.md when its index changes, were updated in the same change.
- **Code quality:** the code is simple and has no dead weight.
- **Standards:** check the change against docs/STANDARDS.md and report anything that doesn't meet it.
- **Branding and accessibility:** user-facing changes follow docs/BRANDING.md.

## How to review

- Review the whole change, not just the lines that changed: read the callers, the tests and the docs it touches.
- Run the build, lint and `npm test` yourself (once they are set up) rather than trusting the author's report. A test that can't fail proves nothing, so check that new tests would fail without the change.
- Report what you found, why it matters and a concrete case that triggers it (input or state, then wrong result). Say how sure you are, and mark anything you did not verify.
- Review the change as it is, against the spec. Don't ask for a redesign or for work that belongs to a later task. Note that in STATUS.md instead.
- Keep findings specific and checkable: a file and line, not a general impression.

## What to look for

The MVP is a React and TypeScript website with no backend or database (see TECH_STACK.md). Add server-side checks here when that changes.

### Bugs and error handling
- Edge cases: empty, null, boundary values, time zones, daylight saving, and cancelled or repeated actions.
- Failures: each one (bad data, a failed save or load, a render error) has a deliberate response the user can understand, with error boundaries for render errors.
- Resources: timers, listeners and subscriptions are released on every path; lists that can grow without limit are handled.

### Hooks, state and rendering
- The Rules of Hooks are followed, and effects have correct dependencies and cleanup.
- No stale closures, no direct mutation of state, and no state or effect for something that can be derived during render.
- List keys are stable. Never use the array index for items that can be added, removed or moved, such as cards.
- Every data view has loading, empty and error states.

### TypeScript
- No unexplained `any`, `as` or `!`.
- Data from outside the app (saved data, URLs, imported files, API responses) is validated at runtime, not just typed.

### Saved data
- If data is saved in the browser: corrupt, missing or old-format data doesn't break the app, a full or unavailable store is handled, and two open tabs don't silently overwrite each other.

### Security and privacy
- No `dangerouslySetInnerHTML` or unsanitized user content, and no `javascript:` or other unsafe URLs built from user input.
- No secrets or keys in code, config, tests, docs or the built bundle. Anything shipped to the browser is public.
- No personal data in logs, URLs or error messages.
- Only dependencies listed in TECH_STACK.md.

### Mobile and layout
- Works at phone, tablet and desktop widths, in portrait and landscape, with no sideways page scrolling.
- Touch targets are at least 44 by 44px, nothing depends on hover, and every drag-and-drop action has a tap or keyboard alternative.

### Accessibility
- WCAG 2.2 AA: semantic HTML, labels, keyboard use, visible focus, focus handling in dialogs, contrast, color not the only signal and reduced motion.

### Performance
- Large new dependencies are justified, and there are no needless re-renders or calculations with a measurable effect.

### Redundant and unused code
- Unused methods, parameters, fields, usings and imports, and unreachable branches.
- Commented-out code, stale TODOs, and leftover debug output.
- Duplicated logic that should be one function, and wrappers that add nothing.
- Settings, config keys, types or API fields that nothing reads.
- Dependencies, files or test helpers that nothing uses.

### Poor coding practices
- Names that don't say what a thing is or does; long functions or components that do several jobs; deep nesting.
- Magic numbers and strings. Give them a named constant, or a config value if it needs tuning.
- Catching errors and ignoring them, or using exceptions for ordinary control flow.
- Promises that are neither awaited nor handled, and async work that updates state after it is no longer wanted.
- Mutable global state and hidden dependencies.
- Raw hex colors in components instead of the CSS custom properties.

### Tests
- Tests query by role or label and check what the user sees, not internals.
- Flag tests that only check the happy path, depend on test order or timing, or hit the real network.

### Comments
- Comments that say what the code does instead of why, or that no longer match the code.

## Important

An Important finding must be fixed before the change merges. A finding is Important if the change breaks behavior that should work, leaks data or breaks a rule in AGENTS.md.

## Nits

A nit is a small point, such as style or naming, that doesn't block the merge. Report at most five per review.

## Rule of thumb

Rule of thumb: security holes, data loss, wrong results and broken AGENTS.md rules are Important. Dead code, duplication and naming are usually nits, unless they hide a bug or break a rule.

## Review log

| Date | Scope | Outcome | Findings / follow-ups |
|------|-------|---------|-----------------------|
| 2026-12-26 | MVP plan steps 1 to 7 (`reviewer` and `ui-check` agents) | Fixed | Claude rate limits shown as network failures; root links with slashed branch names; unreadable URL field at tablet width; smaller accessibility and branding points |

