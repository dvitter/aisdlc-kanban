import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import {
  columnOf,
  stageName,
  stateLabel,
} from "../../../src/web/board/columns.ts";
import { safeLink } from "../../../src/web/board/links.ts";
import type { Board as BoardData } from "../../../src/web/board/types.ts";
import { Board } from "../../../src/web/components/Board.tsx";
import { item } from "./fakes.ts";

const FILE = "https://github.com/o/r/blob/main/docs/STATUS.md";

function board(overrides: Partial<BoardData> = {}): BoardData {
  return {
    items: [
      item({ title: "First", stage: "build" }),
      item({ title: "Second", stage: "unknown" }),
      item({ title: "Shipped", stage: "deploy", state: "done" }),
      item({
        kind: "issue",
        title: "Stuck",
        stage: "build",
        state: "blocked",
        notes: "Waiting on a decision",
        links: [
          { label: "Guide", target: "guide.md" },
          { label: "Guide", target: "guide.md" },
          { label: "Bad", target: "javascript:alert(1)" },
        ],
      }),
    ],
    path: "docs/STATUS.md",
    fileUrl: FILE,
    loadedAt: new Date(2026, 11, 26, 9, 14).getTime(),
    ...overrides,
  };
}

const column = (name: RegExp) => screen.getByRole("region", { name });
const titles = (name: RegExp) =>
  within(column(name))
    .queryAllByRole("button")
    .map((card) => card.querySelector(".card-title")?.textContent);

describe("Board", () => {
  test("puts cards in stage columns in file order", () => {
    render(<Board board={board()} />);
    expect(titles(/^Plan/)).toEqual(["Second"]);
    expect(titles(/^Build, 2 items/)).toEqual(["First", "Stuck"]);
    expect(column(/^Test, 0 items/)).toHaveTextContent(
      "No items in this stage",
    );
    expect(screen.queryByText("Shipped")).not.toBeInTheDocument();
    expect(screen.getByText(/Loaded Dec 26, 2026, 9:14/)).toHaveTextContent(
      "from docs/STATUS.md",
    );
  });

  test("shows and hides completed items", async () => {
    const user = userEvent.setup();
    render(<Board board={board()} />);

    await user.click(
      screen.getByRole("button", { name: "Show completed (1)" }),
    );
    expect(titles(/^Completed/)).toEqual(["Shipped"]);
    await user.click(screen.getByRole("tab", { name: "Completed 1" }));
    await user.click(
      screen.getByRole("button", { name: "Hide completed (1)" }),
    );

    expect(screen.queryByText("Shipped")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monitor 0" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("previews notes and labels issues on a blocked card", () => {
    render(<Board board={board()} />);
    const card = screen.getByRole("button", { name: /Stuck/ });
    expect(card).toHaveTextContent("Waiting on a decision");
    expect(card).toHaveTextContent("Issue");
    expect(card).toHaveTextContent("Blocked");
  });

  test("opens details with only safe links, and returns focus", async () => {
    const user = userEvent.setup();
    render(<Board board={board()} />);
    const card = screen.getByRole("button", { name: /Stuck/ });
    card.focus();

    await user.keyboard("{Enter}");
    const dialog = screen.getByRole("dialog", { name: "Stuck" });
    expect(within(dialog).getByRole("link", { name: "Guide" })).toHaveAttribute(
      "href",
      "https://github.com/o/r/blob/main/docs/guide.md",
    );
    expect(within(dialog).getAllByRole("link")).toHaveLength(1);
    expect(dialog).toHaveTextContent("Bad (javascript:alert(1))");

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(card).toHaveFocus();
  });

  test("closes details on Escape, and shows empty fields", async () => {
    const user = userEvent.setup();
    render(<Board board={board()} />);
    await user.click(screen.getByRole("button", { name: /Second/ }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("StageNot set");
    expect(dialog).toHaveTextContent("LinksNone");

    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("says when the file has no items, and marks the sample", () => {
    render(<Board board={board({ items: [], loadedAt: null })} />);
    expect(screen.getByText(/No stories or issues/)).toBeInTheDocument();
    expect(screen.getByText(/Sample, not live/)).toBeInTheDocument();
  });

  test("moves between phone tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Board board={board()} />);
    screen.getByRole("tab", { name: "Plan 1" }).focus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Design 0" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}a");
    expect(screen.getByRole("tab", { name: "Monitor 0" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("follows a swipe with the selected tab", () => {
    const { container } = render(<Board board={board()} />);
    const scroller = container.querySelector(".board-scroller")!;
    const sections = container.querySelectorAll("[data-column]");
    sections.forEach((section, index) => {
      Object.defineProperty(section, "offsetLeft", { value: 16 + index * 300 });
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 1800 });
    Object.defineProperty(scroller, "clientWidth", { value: 360 });
    const selected = () =>
      screen.getByRole("tab", { selected: true }).textContent;

    fireEvent.scroll(scroller, { target: { scrollLeft: 610 } });
    expect(selected()).toBe("Build 2");
    fireEvent.scroll(scroller, { target: { scrollLeft: 1440 } });
    expect(selected()).toBe("Monitor 0");

    const scrollTo = vi.fn();
    scroller.scrollTo = scrollTo;
    fireEvent.click(screen.getByRole("tab", { name: "Test 0" }));
    expect(scrollTo).toHaveBeenCalledWith({ left: 900 });
  });
});

describe("item helpers", () => {
  test("names states and stages", () => {
    expect(stateLabel(item({ state: "other", stateText: "In review" }))).toBe(
      "In review",
    );
    expect(stateLabel(item({ state: "other", stateText: " " }))).toBe(
      "No state",
    );
    expect(stateLabel(item({ state: "done" }))).toBe("Done");
    expect(stateLabel(item({ state: "in_progress" }))).toBe("In progress");
    expect(stageName("unknown")).toBe("Not set");
    expect(columnOf(item({ stage: "monitor", state: "done" }))).toBe(
      "completed",
    );
  });

  test.each([
    ["https://example.com/a", "https://example.com/a"],
    ["http://example.com", "http://example.com/"],
    ["../README.md#setup", "https://github.com/o/r/blob/main/README.md#setup"],
    ["/src/app.ts", "https://github.com/o/r/blob/main/src/app.ts"],
    ["#items", `${FILE}#items`],
    ["javascript:alert(1)", null],
    ["JavaScript:alert(1)", null],
    ["data:text/html,hi", null],
    ["mailto:a@example.com", null],
    ["http://[", null],
  ])("resolves the link %s", (target, expected) => {
    expect(safeLink(target, { fileUrl: FILE, path: "docs/STATUS.md" })).toBe(
      expected,
    );
  });

  test("finds the repo root when the branch name has a slash", () => {
    const file = {
      fileUrl: "https://github.com/o/r/blob/release/v1/docs/STATUS.md",
      path: "docs/STATUS.md",
    };
    expect(safeLink("/src/app.ts", file)).toBe(
      "https://github.com/o/r/blob/release/v1/src/app.ts",
    );
  });
});
