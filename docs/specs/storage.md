# Browser storage

Everything is kept in local storage. No cookies, database or backend.

| Data | Notes |
| --- | --- |
| Recent URLs | Up to 10 |
| Selected URL | Shown on the next visit |
| Saved boards | The last successful board for each recent URL, with file path and load time. Removed when the URL leaves the list. |
| API key | Removable by the user |
| Theme | `dark` or `light` |

## Rules
- On opening, show the saved board for the selected URL, with its load time. Nothing is fetched until Update.
- A failed load leaves the saved board in place.
- Each value has a version and is checked when read. Corrupt or old data is ignored, not an error **(proposed)**.
- Boards saved before story tiles are ignored; one Update reloads them. The API key, URLs and theme are kept.
- If storage is full or unavailable, the app still works for the visit and says that nothing will be remembered **(proposed)**.
- With two tabs open, a tab re-reads before writing, so it does not drop the other tab's recent URLs or boards **(proposed)**.
