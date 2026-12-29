# MVP tweaks build plan

Builds the [MVP tweaks intent](intent.md): popups close on an outside click, Update shows a central spinner, the board shows one tile per story, and a banner explains when it can only show tasks. No new dependencies.

Status: approved, including the [decisions](#decisions) below.

## Decisions
These settle what the intent leaves open.

| Question | Decision |
| --- | --- |
| How `STATUS.md` marks stories | This repo uses the layout below. Other repos may use any layout that clearly groups items under stories, such as headings, because Claude reads the file. |
| Ungrouped tasks beside stories | Shown as their own cards, after the story tiles in each column |
| A story with no tasks or issues | Done only if the file says so |
| A story tile with a blocked item | Highlighted like a blocked card |
| Saved boards from the current version | Ignored; one Update reloads them. The API key, URLs and theme are kept. |

`STATUS.md` gets a Stories table, and the Items and Issues tables each get a `Story` column:

```markdown
## Stories
| Story | Stage | Summary | Links |
| --- | --- | --- | --- |
| mvp | Deploy | The first read-only board | [intent](changes/mvp/intent.md), [plan](changes/mvp/plan.md) |

## Items
| Item | Story | Stage | State | Notes |
| --- | --- | --- | --- | --- |
| Define the MVP | mvp | Plan | Done | |
```

## Design

### Data
Claude's reply changes from a flat list to:

```
{
  stories: [{ title, stage, state, summary, links, items: [item] }],
  items:   [item]    // those under no story
}
```

Nesting items inside their story means no reference can point to a missing story. An item keeps today's fields, and its `kind` becomes `task` or `issue` (today `story` or `issue`).

A story with items is Done when all of them are Done; its written `state` counts only when it has none. This rule lives in `board/`, not in the prompt, so Claude never calculates it.

### Board
- Columns hold story tiles, then ungrouped cards. Column counts count what is shown.
- A tile shows the title and "n open · n done".
- The story popup shows the summary, stage, links, open items (title, stage, state, Issue label) and the completed count. Items in the list are not clickable.
- A file with no stories shows cards as today, plus a banner in the toolbar, to the right of the "Loaded from" text, saying why. It wraps on narrow screens.

### Popups
The change is in `components/Dialog.tsx`, so it covers both popups. A popup closes only when the press and the release are both on the backdrop, so that dragging to select text in the key field does not close it. The dialog is modal, so the click cannot reach a card underneath.

### Spinner
An overlay below the header shows the spinner and step text. It dims the board and makes it `inert`, which blocks both clicks and keyboard use. The header stays usable. The existing status region still announces each step to screen readers, and reduced motion is respected.

## Steps
Each branch has its tests and is reviewed before merging. Steps 4 and 5 share one branch, because the new reply shape breaks the board until both are done.

| Step | Work | Files | Done when |
| --- | --- | --- | --- |
| 1. Specs | Add the decisions and design above | `docs/spec.md`; `docs/specs/` `ai-reading`, `board`, `messages`, `storage`, `api-key` | Specs reviewed |
| 2. Close popups | Outside click and tap | `components/Dialog.tsx`, `styles/app.css` | Unit and end-to-end tests cover both popups, mouse and touch, and a drag from the key field |
| 3. Spinner | Central overlay | `App.tsx`, `styles/app.css` | Tests show it during each step and gone after success, failure and timeout |
| 4. Story reading | New schema and prompt; restructure this repo's `STATUS.md`; new fixture with stories; update the trial scripts | `ai/`, `docs/STATUS.md`, `docs/tests/accuracy/`, `docs/tests/fixtures/` | The accuracy trial passes 10 of 10 on each file, within 15 seconds |
| 5. Story board | Story Done rule, tiles, story popup, ungrouped-tasks banner, saved board schema, sample board; tell agents in `AGENTS.md` to give each new item a story | `board/`, `components/`, `storage/`, `sample/`, `styles/`, `AGENTS.md` | Tests cover counts, the Done rule, ungrouped cards, the banner showing and hidden, and an old saved board |
| 6. Verify and deploy | `ui-check` and `reviewer` agents, real phones, publish | | Every "Done when" item in the intent passes on the published site |

Source paths without a folder prefix such as `docs/` are under `src/web/`.

Steps 2 and 3 depend only on step 1 and can be released on their own.

## Testing
- Unit and end-to-end tests mock GitHub and Claude.
- The accuracy trial is run by hand. It needs an API key and costs money.
- The existing `status-cases.md` fixture stays unchanged, as the test for a file with no stories.
- `npm run check` passes on every branch.

## Risks
| Risk | Response |
| --- | --- |
| Claude groups items differently between runs | Trial before the board is built; adjust the prompt, effort or model |
| Claude treats checklist entries under a task as tasks | State the difference in the prompt and cover it in the new fixture |
| The nested reply is slower | Time it in step 4 |
| Restructuring `STATUS.md` confuses the published app | Merge it with the new reading, on the steps 4 and 5 branch |
