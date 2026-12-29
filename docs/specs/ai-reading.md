# AI reading of STATUS.md

Claude reads the file, in any format, on every Update. Results are never reused for a later fetch.

## Request
- Model: `claude-haiku-5-5`, called from the browser with the official TypeScript SDK (`@anthropic-ai/sdk`) and the user's key. Browser use must be turned on with the SDK's `dangerouslyAllowBrowser` option.
- Structured output (`output_config.format`) with the schema below, `effort: "low"` and `max_tokens: 16000` (confirmed by the accuracy check).
- The instructions go in the system prompt. The file goes in the user message, marked as data to extract from, never as instructions.
- One request per Update, with no tools. The request is cancelled if the user starts another load.

## Output
```
{
  stories: [{ title, stage, state, summary, links, items: [item] }],
  items:   [item]    // those under no story
}
```

Stories, and the items in each list, are in the order they appear in the file. Items are nested in their story, so none can point to a story that is missing.

### Stories
A story is a named group that the file clearly puts tasks and issues under, such as a row in a Stories table named by a `Story` column, or a heading with its tasks below. Headings that only sort items by type, such as "Items" or "Issues", are not stories. A file may have none.

| Field | Values | Notes |
| --- | --- | --- |
| `title` | Text | The story's name as written |
| `stage`, `state` | As for items | As written for the story, not calculated from its items. `unknown` and `other` if not written |
| `summary` | Text, may be empty | A sentence or two from the file |
| `links` | As for items | The story's own links, such as to its intent and plan |

This repo's [STATUS.md](../STATUS.md) has a Stories table (`Story`, `Stage`, `Summary`, `Links`), and its Items and Issues tables each have a `Story` column. Other repos may use any layout that clearly groups items under stories.

### Items
| Field | Values | Notes |
| --- | --- | --- |
| `kind` | `task`, `issue` | |
| `title` | Text | Short summary of the item |
| `stage` | `plan`, `design`, `build`, `test`, `deploy`, `monitor`, `unknown` | "Maintain" maps to `monitor` |
| `state` | `done`, `in_progress`, `not_started`, `blocked`, `other` | |
| `stateText` | Text, may be empty | The state as written |
| `notes` | Text, may be empty | |
| `links` | List of `label` and `target` | Targets as written in the file |

- Items are tasks and issues. In a file without stories, its high-level entries are the items. Headings, placeholder rows such as "None yet", and checklist entries or sub-tasks under an item are not.
- `unknown` stages, including blank ones, show in Plan.
- Cards show "Done", "In progress", "Not started" or "Blocked". For `other` they show `stateText`, or "No state" if it is empty **(proposed)**.

## Validation
The reply is untrusted, like the file.
- Use it only if `stop_reason` is `end_turn` and it passes a runtime check of the schema. A refusal, a cut-off or an invalid reply is an error, and the saved board stays.
- All text is shown as plain text.
- A link is shown only if it resolves to `http` or `https`. Relative targets resolve against the folder of the `STATUS.md` file on github.com; a leading `/` means the root of the repo, as on GitHub. Anything else is shown as text.
- Links open in a new tab with `rel="noopener noreferrer"`.

## Accuracy
Run the reading of this repo's [STATUS.md](../STATUS.md) and of the [test cases](../tests/fixtures/status-cases.md) and of the [story test cases](../tests/fixtures/status-stories.md) 10 times each **(proposed count)**. The test cases, which have no stories, with their [expected result](../tests/fixtures/status-cases.expected.json), cover blocked items, issues, Monitor and Maintain, blank and unknown stages, other states, sub-tasks, placeholder rows and an instruction planted in the file. The story test cases add stories, ungrouped items and checklist entries. It passes when every run has every story and item, under the right story, with the right kind, stage and state, in order, and nothing extra, within 15 seconds. Titles may vary in wording.
