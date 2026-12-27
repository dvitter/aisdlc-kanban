import type { Item } from "../../../src/web/ai/items.ts";

export type Expected = Pick<Item, "kind" | "title" | "stage" | "state">;

const COMPARED = ["kind", "stage", "state"] as const;

/** Differences from the expected result. Titles may vary in wording. */
export function compareItems(actual: Item[], expected: Expected[]): string[] {
  const problems: string[] = [];
  if (actual.length !== expected.length) {
    problems.push(`${actual.length} items, expected ${expected.length}`);
  }
  expected.forEach((want, index) => {
    const got = actual[index];
    if (!got) return;
    for (const field of COMPARED) {
      if (got[field] !== want[field]) {
        problems.push(
          `item ${index + 1} "${want.title}": ${field} is ${got[field]}, expected ${want[field]} (got title "${got.title}")`,
        );
      }
    }
  });
  return problems;
}

const STATE_NAMES: Record<string, Item["state"]> = {
  done: "done",
  "in progress": "in_progress",
  "not started": "not_started",
  blocked: "blocked",
};

function toStage(text: string): Item["stage"] {
  const stage = text.toLowerCase();
  switch (stage) {
    case "plan":
    case "design":
    case "build":
    case "test":
    case "deploy":
    case "monitor":
      return stage;
    case "maintain":
      return "monitor";
    default:
      return "unknown";
  }
}

/** The expected items of this repo's STATUS.md, read from its two tables. */
export function expectedFromTables(markdown: string): Expected[] {
  const expected: Expected[] = [];
  let kind: Item["kind"] | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.startsWith("|")) {
      kind = null;
      continue;
    }
    const cells = line.split("|").map((cell) => cell.trim());
    const [, title = "", stage = "", state = ""] = cells;
    if (title === "Item") kind = "story";
    else if (title === "Issue") kind = "issue";
    else if (kind && !/^-+$/.test(title) && title !== "None yet") {
      expected.push({
        kind,
        title,
        stage: toStage(stage),
        state: STATE_NAMES[state.toLowerCase()] ?? "other",
      });
    }
  }
  return expected;
}
