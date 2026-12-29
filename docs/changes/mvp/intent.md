# AI SDLC Kanban Website MVP

## Original Intent (do not modify this section)
Create a React Typescript website under /src/web the works in browsers and is usable on mobile devices.

The user will enter a URL at the top of the page pointed to a GitHub repo and when they click the update button by the URL the tool will search the repo for a STATUS.md file and display the details of all high level stories on a Kanban board on the web page. The Kanban board will feature 6 columns matching the 6 AI SDLC stages:
1. Plan
2. Design
3. Build
4. Test
5. Deploy
6. Maintain
A seventh column named Completed will be hidden by default but can be display if the user desires. 

Each story in the STATUS.md file will be represented by a card in the column matching the stories current phase. It will have a title which will be a short summary of the story no more than 2 lines.

On a mobile device the user should be able to swipe left and right to switch between phases and scroll update and down to scroll through a list of stories.

In the MVP all story data will be read only, no changes can be made to stories or their status during the MVP release.

The app should remember the last 10 GitHub repo URLs the user has entered and display those in a dropdown where they can select a previoulsy entered URL or enter a new one. By default the last URL selected will be shown. Since we will not have a database in the MVP I think we can store these in a cookie for the user.

## Refinements (2026-12-26)
These clarify the original intent. Where they differ from it, these apply.

### Repositories
- Public GitHub repos only.
- For a new user, the URL defaults to this project's repo: https://github.com/dvitter/aisdlc-kanban. After that, the last selected URL is shown.
- Look for `docs/STATUS.md`, then `STATUS.md` in the root, then anywhere in the repo. If the wider search finds several, use the one with the shortest path and say which was used.

### Reading STATUS.md
- AI interprets the file, in any format, every time it is fetched.
- The AI provider is the Claude API, called directly from the browser, using Claude Haiku 5.5. Check its accuracy against this repo's STATUS.md.
- Each user supplies their own API key. With no key, the app asks for one. On a first visit without a key, show a saved sample board of this repo, marked as a sample.
- Stories and issues are both shown, with issues labeled.

### Board
- The sixth column is named Monitor. "Maintain" in a file maps to it.
- A story with a blank or unrecognized stage goes in Plan.
- The hidden Completed column holds every item with a state of Done, whatever its stage.
- Cards in a column are in the same order as in STATUS.md.
- The product is called AI-SDLC Kanban for now.
- Light and dark mode, using Lucide icons (see [BRANDING.md](../../BRANDING.md)).
- The app starts in dark mode by default, whatever the device setting. A change between dark and light mode is remembered between sessions.
- The board follows [mockup 07](../../mockups/07-pipeline.html): a pipeline header of joined, arrow-shaped stages, each with its own color, icon and card count (colors and styles in [BRANDING.md](../../BRANDING.md#board)).
- On phones, stage tabs with counts replace the pipeline header.
- The Completed column, when shown, joins the end of the pipeline.
- A card shows a title of up to 2 lines, its state, and an Issue label if it is an issue. A blocked card also highlights its title and previews its notes in up to 2 lines. Tapping a card opens the stage, state, notes and links.
- On opening, show the last board saved in the browser, with its load time. Update fetches it again.

### Storage and safety
- Keep the URLs, saved boards and API key in browser local storage, not a cookie.
- The API key is sent only to the AI provider, and the user can remove it.
- Treat STATUS.md as untrusted: validate the AI's output, show it as plain text and allow only safe links.

### Out of scope
Editing stories, private repos, user accounts and a backend.

### Done when
- Entering this repo's URL shows every STATUS.md item in the right column, checked over several runs because AI results can vary.
- Swipe and scroll work at 360px width on current iOS Safari and Android Chrome.
- A board appears within 15 seconds.
- A bad URL, missing file, private repo, rate limit, and missing or rejected API key each show what happened and what to do next.