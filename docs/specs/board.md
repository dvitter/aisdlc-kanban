# Board

Read-only. The chosen design is [mockup 07](../mockups/07-pipeline.html); colors, icons and styling are in [BRANDING.md](../BRANDING.md#board). Mockups [01](../mockups/01-desktop-board.html) to [03](../mockups/03-card-details-dark.html) show behavior and layout only.

## Columns
- Six, in order: Plan, Design, Build, Test, Deploy, Monitor.
- A pipeline header shows each stage's icon, name and card count. Each column has an accessible name.
- An empty column says "No items in this stage".
- Every item with state Done goes in Completed, whatever its stage, and is not counted in its stage.
- Completed is hidden by default. A "Show completed (n)" / "Hide completed (n)" button adds it at the end of the pipeline. The choice is not remembered between visits **(proposed)**.
- Cards keep the order of `STATUS.md`.

## Toolbar
Shows when the board was loaded and from which file path, and the completed button.

## Cards
- Title, up to 2 lines.
- State, with an icon.
- An "Issue" label on issues.
- Blocked: the title is highlighted and the notes show, up to 2 lines.

## Card details
Tapping a card, or pressing Enter or Space on it, opens a dialog with the full title, type, stage, state, notes and links. An item with no recognized stage shows "Not set" **(proposed)**. Escape or the close button closes it and returns focus to the card.

## Screen sizes
| Width | Layout |
| --- | --- |
| Under 640px | Stage tabs with counts replace the pipeline header. One column shows at a time, with part of the next visible. Swiping and tapping a tab both change column, and the selected tab follows. Each column shows its stage name. |
| 640px and up | Pipeline header over the columns. If they don't fit, header and columns scroll sideways together inside the board; the page never does. |

With Completed shown, phones get a Completed tab too. Columns scroll vertically. The layout works at 360px on current iOS Safari and Android Chrome.
