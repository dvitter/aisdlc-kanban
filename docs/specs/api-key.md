# API key and sample board

Each user supplies their own Claude API key. Mockup: [04](../mockups/04-first-visit.html).

## Key
- The key button opens a dialog to add, replace or remove the key, with a link to the Claude Console to get one.
- The field hides what is typed, and a saved key is never shown again in full **(proposed)**.
- The dialog says the key is saved in this browser and sent only to the Claude API, and can be removed at any time.
- The key is checked when it is first used, not when it is saved **(proposed)**.
- The key never appears in URLs, logs or error messages, and is sent only to `api.anthropic.com`.
- The dialog advises using a key with a spending limit **(proposed)**, because anything that can run script on the page can read local storage.

## Without a key
- On a first visit, the page shows the sample board, marked "Sample", and opens the key dialog. The dialog offers "View sample board" and "Save key". It closes as [other popups](board.md#closing-popups) do, and closing it discards a half-typed key.
- Selecting Update without a key opens the dialog. After saving, the load continues **(proposed)**.
- A returning user without a key still sees saved boards.

## Sample board
A copy of this repo's board, with its story tiles, bundled with the app as data in the AI output form. It needs no network or key, shows "Sample, not live" instead of a load time, and is never saved as a real board.
