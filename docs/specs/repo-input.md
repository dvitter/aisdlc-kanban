# Repository input

The URL field, the Update button and the recent URL list. Mockups: [04](../mockups/04-first-visit.html), [05](../mockups/05-phone-recent-urls-error.html).

## Behavior
- The header holds the product name, a combobox for the repo URL, the Update button, an API key button and a light/dark button.
- A new user sees `https://github.com/dvitter/aisdlc-kanban`. A returning user sees the last URL selected.
- The user can type or paste a URL, or pick one from the list.
- Update (or Enter in the field) loads that repo. See [status-file.md](status-file.md).
- Picking a URL from the list makes it the selected URL and shows its saved board, without fetching. With no saved board, the page says so.

## Accepted URLs
- `https://github.com/{owner}/{repo}`, with an optional trailing `/` or `.git`, surrounding spaces or missing `https://` **(proposed)**.
- Other hosts, other schemes and deeper links such as `/tree/main` are rejected with a message showing the expected form **(proposed)**.
- URLs are stored in the form `https://github.com/{owner}/{repo}`. Two that differ only in letter case are the same repo.

## Recent URLs
- The last 10, most recently used first, without duplicates.
- A valid URL joins the list when the user selects Update, even if loading then fails **(proposed, as in mockup 05)**.
- Kept in local storage. See [storage.md](storage.md).

## Accessibility
The combobox has the label "GitHub repo URL", works with the arrow keys, Enter and Escape, and uses text of at least 16px.
