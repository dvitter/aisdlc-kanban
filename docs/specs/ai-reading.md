# AI reading of STATUS.md

Claude reads the file, in any format, on every Update. Results are never reused for a later fetch.

## Request
- Model: `claude-haiku-5-5`, called from the browser with the official TypeScript SDK (`@anthropic-ai/sdk`) and the user's key. Browser use must be turned on with the SDK's `dangerouslyAllowBrowser` option.
- Structured output (`output_config.format`) with the schema below, `effort: "low"` and `max_tokens: 16000` **(proposed, confirmed by the accuracy check)**.
- The instructions go in the system prompt. The file goes in the user message, marked as data to extract from, never as instructions.
- One request per Update, with no tools. The request is cancelled if the user starts another load.

## Output
A list of items in the order they appear in the file.

| Field | Values | Notes |
| --- | --- | --- |
| `kind` | `story`, `issue` | |
| `title` | Text | Short summary of the item |
| `stage` | `plan`, `design`, `build`, `test`, `deploy`, `monitor`, `unknown` | "Maintain" maps to `monitor` |
| `state` | `done`, `in_progress`, `not_started`, `blocked`, `other` | |
| `stateText` | Text, may be empty | The state as written |
| `notes` | Text, may be empty | |
| `links` | List of `label` and `target` | Targets as written in the file |

- Only high-level stories and issues are items. Headings, placeholder rows such as "None yet" and sub-tasks are not.
- `unknown` stages, including blank ones, show in Plan.
- Cards show "Done", "In progress", "Not started" or "Blocked". For `other` they show `stateText`, or "No state" if it is empty **(proposed)**.

## Validation
The reply is untrusted, like the file.
- Use it only if `stop_reason` is `end_turn` and it passes a runtime check of the schema. A refusal, a cut-off or an invalid reply is an error, and the saved board stays.
- All text is shown as plain text.
- A link is shown only if it resolves to `http` or `https`. Relative targets resolve against the folder of the `STATUS.md` file on github.com; a leading `/` means the root of the repo, as on GitHub. Anything else is shown as text.
- Links open in a new tab with `rel="noopener noreferrer"`.

## Accuracy
Run the reading of this repo's [STATUS.md](../STATUS.md) and of the [test cases](../tests/fixtures/status-cases.md) 10 times each **(proposed count)**. The test cases' [expected result](../tests/fixtures/status-cases.expected.json) covers blocked items, issues, Monitor and Maintain, blank and unknown stages, other states, sub-tasks, placeholder rows and an instruction planted in the file. It passes when every run has every item, with the right kind, stage and state, in order, and nothing extra. Titles may vary in wording.
