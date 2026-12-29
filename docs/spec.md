# Spec

The central spec for this project. Details for each area live in sub-files under [specs/](specs/). When a new spec is added there, add it to the index below.

## The product

AI-SDLC Kanban is a read-only website that shows a public GitHub repo's `STATUS.md` as a Kanban board of user stories across the six AI SDLC stages. It runs entirely in the browser: GitHub supplies the file, Claude reads it with the user's own API key, and local storage keeps what is remembered. The source of requirements is the [MVP intent](changes/mvp/intent.md), changed by the [MVP tweaks intent](changes/mvp-tweaks/intent.md). The build order is in the [MVP plan](changes/mvp/plan.md) and the [MVP tweaks plan](changes/mvp-tweaks/plan.md).

## Flow

1. The user chooses a repo URL and selects Update.
2. The app finds `STATUS.md` in the repo.
3. Claude turns it into stories, each with its tasks and issues, and any that belong to no story.
4. The app checks the list, shows the board and saves it.

## Spec index

| Spec | Description |
| --- | --- |
| [Repository input](specs/repo-input.md) | URL field, Update and recent URLs |
| [Finding STATUS.md](specs/status-file.md) | GitHub search order and limits |
| [AI reading](specs/ai-reading.md) | Claude request, output fields, validation and accuracy |
| [API key and sample board](specs/api-key.md) | Adding and removing the key, first visit |
| [Board](specs/board.md) | Columns, cards, details and phone layout |
| [Browser storage](specs/storage.md) | What is saved and how it is checked |
| [Appearance and accessibility](specs/appearance.md) | Light and dark mode, responsive design, accessibility |
| [Loading and error messages](specs/messages.md) | Progress, timeouts and every error case |

Items marked **(proposed)** in the specs go beyond the MVP intent and need review.

## Out of scope for the MVP

Editing stories, private repos, user accounts and a backend.
