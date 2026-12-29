# Board

Read-only. The chosen design is [mockup 07](../mockups/07-pipeline.html); colors, icons and styling are in [BRANDING.md](../BRANDING.md#board). Mockups [01](../mockups/01-desktop-board.html) to [03](../mockups/03-card-details-dark.html) show behavior and layout only.

## Story tiles and cards
The board shows one tile per story, not one per task. Tasks and issues under no story show as cards of their own. A file with no stories shows only cards.

A story is Done when every task and issue under it is Done. The state written for the story counts only when it has none. The app applies this rule, not Claude.

## Columns
- Six, in order: Plan, Design, Build, Test, Deploy, Monitor.
- A pipeline header shows each stage's icon, name and count of tiles and cards. Each column has an accessible name.
- An empty column says "No items in this stage".
- Every Done story and Done card goes in Completed, whatever its stage, and is not counted in its stage.
- A story goes in the stage written for it; a blank or unrecognized stage goes in Plan.
- Completed is hidden by default. A "Show completed (n)" / "Hide completed (n)" button adds it at the end of the pipeline. The choice is not remembered between visits **(proposed)**.
- In each column, story tiles come first, then ungrouped cards, each in the order of `STATUS.md`.

## Toolbar
Shows when the board was loaded and from which file path, and the completed button.

## Banner when tasks are not grouped
When a file has tasks or issues but no stories, a banner above the board, to the right of the "Loaded from" text in the toolbar, says:

> Showing individual tasks because STATUS.md does not group them by story or intent. Group the tasks in STATUS.md and the board will show the parent stories.

- On a narrow screen it wraps below that text.
- It does not show when the file has at least one story, or has no tasks or issues.
- It is information, not an error.

## Story tiles
- Title, up to 2 lines.
- The counts of open and completed tasks and issues, for example "5 open · 12 done".
- If an open item is blocked, the title is highlighted as on a blocked card.

## Cards
- Title, up to 2 lines.
- State, with an icon.
- An "Issue" label on issues.
- Blocked: the title is highlighted and the notes show, up to 2 lines.

## Card details
Tapping a tile or card, or pressing Enter or Space on it, opens a dialog. No recognized stage shows "Not set" **(proposed)**.

- A card's dialog has the full title, type (Task or Issue), stage, state, notes and links.
- A story's dialog has the full title, stage, summary, links, the open tasks and issues and the number completed. Each open one shows its title, stage and state, with an "Issue" label on issues. Completed ones are a count only. The list items cannot be opened.

## Closing popups
This applies to these dialogs and the [API key dialog](api-key.md).

- Escape, the close button, or a click or tap outside the dialog closes it and returns focus to where it was opened from.
- A click closes it only if the press and the release are both outside, so dragging to select text does not.
- The click that closes a dialog does nothing else.

## Screen sizes
| Width | Layout |
| --- | --- |
| Under 640px | Stage tabs with counts replace the pipeline header. One column shows at a time, with part of the next visible. Swiping and tapping a tab both change column, and the selected tab follows. Each column shows its stage name. |
| 640px and up | Pipeline header over the columns. If they don't fit, header and columns scroll sideways together inside the board; the page never does. |

With Completed shown, phones get a Completed tab too. Columns scroll vertically. The layout works at 360px on current iOS Safari and Android Chrome.
