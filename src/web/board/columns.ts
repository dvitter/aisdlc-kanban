import type { Item, Stage } from "../ai/items.ts";

export const BOARD_STAGES = [
  "plan",
  "design",
  "build",
  "test",
  "deploy",
  "monitor",
] as const;

export type ColumnId = (typeof BOARD_STAGES)[number] | "completed";

export const COLUMN_NAMES: Record<ColumnId, string> = {
  plan: "Plan",
  design: "Design",
  build: "Build",
  test: "Test",
  deploy: "Deploy",
  monitor: "Monitor",
  completed: "Completed",
};

/** An item with its place in the file, which identifies it on the board. */
export type BoardItem = Item & { id: number };

export function stageName(stage: Stage): string {
  return stage === "unknown" ? "Not set" : COLUMN_NAMES[stage];
}

export function stateLabel({ state, stateText }: Item): string {
  switch (state) {
    case "done":
      return "Done";
    case "in_progress":
      return "In progress";
    case "not_started":
      return "Not started";
    case "blocked":
      return "Blocked";
    case "other":
      return stateText.trim() || "No state";
  }
}

/** Done items go in Completed; an item with no known stage goes in Plan. */
export function columnOf({ state, stage }: Item): ColumnId {
  if (state === "done") return "completed";
  return stage === "unknown" ? "plan" : stage;
}

export function groupItems(items: Item[]): Record<ColumnId, BoardItem[]> {
  const columns: Record<ColumnId, BoardItem[]> = {
    plan: [],
    design: [],
    build: [],
    test: [],
    deploy: [],
    monitor: [],
    completed: [],
  };
  items.forEach((item, id) => columns[columnOf(item)].push({ ...item, id }));
  return columns;
}
