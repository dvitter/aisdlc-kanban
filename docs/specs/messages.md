# Loading and error messages

A board appears within 15 seconds of Update.

## Loading
- Show a spinner in the middle of the page with what is happening: "Finding STATUS.md", then "Reading with Claude".
- Any saved board stays visible, dimmed. It cannot be clicked or reached by keyboard until the load ends.
- The header stays usable, so another load can be started.
- The spinner goes when the load succeeds, fails or times out.
- Each step is announced to screen readers, and reduced motion is respected.
- Give up after 30 seconds with a message to try again **(proposed)**.

## Errors
Each says what happened and what to do next. The saved board stays visible.

| Case | Message says | Next step offered |
| --- | --- | --- |
| Not a GitHub repo URL | The URL was not understood | Use `https://github.com/owner/repo` |
| Repo not found or private | It may be private or the URL wrong; only public repos work | Check the URL or choose another |
| No `STATUS.md` | The repo has none (and if the search was incomplete, say so) | Add `docs/STATUS.md` or choose another repo |
| File too large | It is over the size limit | Choose another repo or shorten the file |
| GitHub rate limit | The hourly limit is reached | Try again after the reset time GitHub gives |
| Missing API key | A key is needed to read the file | Add a key |
| Rejected API key | Claude did not accept the key | Replace the key |
| Claude rate limit, overload or billing | What Claude reported | Wait, or check the account |
| Unusable AI reply | The file could not be read | Try again |
| Network failure or timeout | The service could not be reached | Check the connection and try again |

A file with no stories, tasks or issues is not an error: show the empty board and say none were found **(proposed)**. A display error shows a message with a reload button.
