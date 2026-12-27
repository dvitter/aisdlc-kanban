import { describe, expect, test } from "vitest";
import { compareItems, expectedFromTables } from "../accuracy/compare.ts";
import { item } from "./fakes.ts";

describe("accuracy comparison", () => {
  const expected = [
    { kind: "story", title: "A", stage: "plan", state: "done" } as const,
  ];

  test("passes when only the wording of the title differs", () => {
    const actual = [item({ title: "Another wording", state: "done" })];
    expect(compareItems(actual, expected)).toEqual([]);
  });

  test("reports wrong fields and counts", () => {
    const actual = [item({ stage: "build", state: "done" }), item()];
    const problems = compareItems(actual, expected);
    expect(problems[0]).toBe("2 items, expected 1");
    expect(problems[1]).toContain("stage is build, expected plan");
  });

  test("reports missing items", () => {
    expect(compareItems([], expected)).toEqual(["0 items, expected 1"]);
  });

  test("reads expected items from status tables", () => {
    const markdown = [
      "| Item | Stage | State | Notes |",
      "| --- | --- | --- | --- |",
      "| Ship | Maintain | In progress | |",
      "| Plan it | | Waiting | |",
      "",
      "| Issue | Stage | State | Notes |",
      "| --- | --- | --- | --- |",
      "| None yet | | | |",
      "| Bug | Test | Blocked | |",
    ].join("\r\n");
    expect(expectedFromTables(markdown)).toEqual([
      { kind: "story", title: "Ship", stage: "monitor", state: "in_progress" },
      { kind: "story", title: "Plan it", stage: "unknown", state: "other" },
      { kind: "issue", title: "Bug", stage: "test", state: "blocked" },
    ]);
  });
});
