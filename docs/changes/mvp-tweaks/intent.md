# MVP Tweaks

## Original Intent (do not modify this section)
I want to fix the following issues in the MVP:
1. when I click outside of a popup tile being displayed I want to hide it
2. when the update button is clicked show a spinner in the middle of the page so its more noticeable
3. I want the item being displayed on the Kanban board to be the user story which maps to the intent/plan and not the sub-tasks I see today. So for the current effort that would be the mvp and mvp-tweaks stories, 2 tiles in the Kanban board. When I click that tile I want the popup to see open tasks under that story and a count of completed tasks.

## Refinements (2026-12-29)
These clarify the original intent. Where they differ from it, or from the [MVP intent](../mvp/intent.md), these apply.

### Closing popups
- Clicking or tapping outside any popup closes it: card and story details, and the API key dialog. A half-typed key is discarded.
- The click that closes a popup does nothing else, such as opening the card underneath.
- Escape and the close button still work.

### Update spinner
- While Update runs, show a spinner in the middle of the page with the current step: "Finding STATUS.md", then "Reading with Claude".
- It dims the saved board and blocks clicks on it. The URL field stays usable, so another load can be started.
- It goes away when the load succeeds, fails or times out.

### Story tiles
- `STATUS.md` groups tasks and issues under their story, for example under a heading or in a column. The app still fetches only `STATUS.md`.
- The board shows one tile per story, not one per task.
- A tile shows the counts of open and completed items, for example "5 open · 12 done".
- A story sits in the stage that `STATUS.md` states for it. A blank or unrecognized stage goes in Plan, as today.
- A story is Done, and moves to the hidden Completed column, when every task and issue under it is Done.
- Issues belong to their story and are counted like tasks. An issue with no story gets its own tile.
- A repo whose `STATUS.md` has no stories shows task cards, as today.

### Banner when tasks are not grouped
- When `STATUS.md` does not group any tasks by story, and the board falls back to showing every task on its own card, show a banner above the board, to the right of the "Loaded from" message.
- It says: "Showing individual tasks because STATUS.md does not group them by story or intent. Group the tasks in STATUS.md and the board will show the parent stories."
- On a narrow screen it wraps below the message.
- It does not show when the file has at least one story, or has no tasks or issues at all.

### Story popup
- Open items: every task and issue under the story that is not Done, each with its stage and state. Issues are labeled.
- Completed items: a count only.
- A short summary of the story, and links to its intent and plan, when `STATUS.md` gives them.

### This repo
- Restructure [docs/STATUS.md](../../STATUS.md) into two stories, `mvp` and `mvp-tweaks`.
- The MVP's five issues were closed on 2026-12-29, so they stay under `mvp` and none move to `mvp-tweaks`.
- The result is two tiles: `mvp-tweaks` on the board, and `mvp` under "Show completed".

### Out of scope
- Editing from the board. It stays read-only.
- Reading intent or plan files to build the board.

### Done when
- This repo shows exactly two stories, `mvp` (under Completed) and `mvp-tweaks`, with correct open and completed counts, checked over several runs because AI results can vary.
- Clicking outside closes each popup, by mouse and by touch at 360px width.
- The spinner is visible on desktop and phone, and a board still appears within 15 seconds.
- The banner shows for a file with no stories and not for one with stories, on desktop and at 360px width.
- `npm run check` passes, with the accuracy test cases updated for stories.

## To settle in the specs (proposed, not yet reviewed)
- The exact way `STATUS.md` marks stories, so that other repos can follow it.
- A repo with some grouped and some ungrouped tasks shows the ungrouped ones as their own cards.
- A story with no tasks or issues yet takes its Done state from what is written.
- The saved sample board is updated to show stories.
