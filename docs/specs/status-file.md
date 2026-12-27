# Finding and fetching STATUS.md

Public GitHub repos only, through the GitHub REST API without sign-in.

## Search order
1. Check that the repo exists (`GET /repos/{owner}/{repo}`). This also gives the default branch, which is the one read **(proposed)**.
2. `docs/STATUS.md`
3. `STATUS.md` in the root
4. Anywhere in the repo, using the recursive file tree of the default branch. If there are several, use the one with the shortest path (fewest characters, then alphabetical **(proposed tie-break)**) and say which was used.

- The file name must be exactly `STATUS.md` **(proposed)**.
- The board's toolbar always shows the path used.
- If GitHub returns a truncated tree and no match is found, say that the search was incomplete **(proposed)**.

## Limits
- Without sign-in GitHub allows 60 requests an hour per IP address. One load uses up to five, when the file is only found by searching the tree.
- A file over 200 KB is not sent to the AI; the user is told it is too large **(proposed)**.

## Failures
Bad repo, private repo, missing file, rate limit and network errors are listed in [messages.md](messages.md). GitHub answers "not found" for both missing and private repos, so one message covers both.
