import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { App } from "../../../src/web/App.tsx";
import { ErrorBoundary } from "../../../src/web/components/ErrorBoundary.tsx";
import {
  claudeError,
  claudeItems,
  claudeReply,
  fileReply,
  item,
  json,
  type Route,
} from "./fakes.ts";

const URL_A = "https://github.com/o/a";
const URL_B = "https://github.com/o/b";

type Replies = { repo?: Route; file?: Route; claude?: Route };

function stubNetwork(replies: Replies = {}) {
  const {
    repo = () => json({ default_branch: "main" }),
    file = () => fileReply("# Status"),
    claude = () => claudeItems([item({ title: "Loaded story" })]),
  } = replies;
  const fetch = vi.fn(async (input: string | URL) => {
    const url = String(input);
    if (url.startsWith("https://api.anthropic.com/")) return claude();
    if (url.includes("/contents/")) return file();
    return url.includes("/git/trees/")
      ? json({ tree: [], truncated: false })
      : repo();
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

function start({ key = "secret" } = {}) {
  if (key) window.localStorage.setItem("kanban.key", `{"v":1,"data":"${key}"}`);
  const view = render(<App />);
  return { ...view, user: userEvent.setup() };
}

const field = () => screen.getByRole("combobox", { name: "GitHub repo URL" });
const updateButton = () => screen.getByRole("button", { name: "Update" });

async function load(user: ReturnType<typeof userEvent.setup>, url = URL_A) {
  await user.clear(field());
  await user.type(field(), url);
  await user.click(updateButton());
}

describe("loading a repo", () => {
  test("shows the board and keeps it for the next visit", async () => {
    stubNetwork();
    const first = start();
    await load(first.user);
    expect(await screen.findByText("Loaded story")).toBeInTheDocument();
    expect(screen.getByText(/Loaded .* from docs\/STATUS.md/)).toBeVisible();
    first.unmount();

    const fetch = stubNetwork();
    render(<App />);
    expect(screen.getByText("Loaded story")).toBeInTheDocument();
    expect(field()).toHaveValue(URL_A);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  test("says what it is doing, and cancels for another load", async () => {
    let release: (reply: Response) => void = () => {};
    stubNetwork({
      claude: () => new Promise<Response>((done) => (release = done)),
    });
    const { user } = start();
    await load(user);
    await screen.findByText("Reading with Claude");

    stubNetwork({ repo: () => json({}, 404) });
    await load(user, URL_B);
    await act(async () => release(claudeItems([item({ title: "Stale" })])));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Repository not found",
    );
    expect(screen.queryByText("Stale")).not.toBeInTheDocument();
    expect(screen.queryByText("Reading with Claude")).not.toBeInTheDocument();
  });

  test("gives up after 30 seconds", async () => {
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      return new Promise((_done, fail) => {
        init.signal?.addEventListener("abort", () => fail(new Error("abort")));
      });
    });
    start();
    vi.useFakeTimers();
    fireEvent.click(updateButton());
    expect(screen.getByText("Finding STATUS.md")).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The service could not be reached",
    );
  });

  test("shows a saved board when its URL is picked", async () => {
    stubNetwork();
    const { user } = start();
    await load(user, URL_A);
    await screen.findByText("Loaded story");
    stubNetwork({ repo: () => json({}, 404) });
    await load(user, URL_B);
    await screen.findByRole("alert");
    expect(screen.getByText(/No saved board/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show recent URLs" }));
    await user.click(screen.getByRole("option", { name: URL_A }));
    expect(screen.getByText("Loaded story")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test.each<[string, Replies, RegExp]>([
    ["a missing repo", { repo: () => json({}, 404) }, /private.*Check the URL/],
    ["a missing file", { file: () => json({}, 404) }, /No STATUS.md.*Add docs/],
    [
      "a large file",
      { file: () => fileReply("x", 300_000) },
      /too large.*200 KB/,
    ],
    [
      "GitHub's limit",
      {
        repo: () =>
          json({}, 403, {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": "1798300000",
          }),
      },
      /hourly limit.*Try again after \d/,
    ],
    [
      "a rejected key",
      { claude: () => claudeError(401, "no") },
      /did not accept.*Replace the key/,
    ],
    [
      "Claude's limit",
      { claude: () => claudeError(429, "Rate limited.") },
      /Claude reported: Rate limited/,
    ],
    [
      "an unusable reply",
      { claude: () => claudeReply("nope") },
      /could not be read.*Try again/,
    ],
    [
      "a network failure",
      { repo: () => Promise.reject(new TypeError("offline")) },
      /could not be reached.*Check your connection/,
    ],
  ])("explains %s and keeps the saved board", async (_name, replies, text) => {
    stubNetwork();
    const { user } = start();
    await load(user);
    await screen.findByText("Loaded story");

    stubNetwork(replies);
    await user.click(updateButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(text);
    expect(screen.getByText("Loaded story")).toBeInTheDocument();
  });

  test("rejects a URL that is not a repo", async () => {
    const fetch = stubNetwork();
    const { user } = start();
    await load(user, "https://gitlab.com/o/r");
    expect(screen.getByRole("alert")).toHaveTextContent("not understood");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("without a key", () => {
  test("asks for one on Update, then carries on loading", async () => {
    const fetch = stubNetwork();
    const { user } = start({ key: "" });
    await user.click(screen.getByRole("button", { name: "View sample board" }));
    await user.click(updateButton());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Sample, not live/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Your key"), "secret{Enter}");
    expect(await screen.findByText("Loaded story")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("keeps saying a key is needed if the dialog is closed", async () => {
    const fetch = stubNetwork();
    const { user } = start({ key: "" });
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(updateButton());
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByRole("alert")).toHaveTextContent("key is needed");

    // Saving a key from the header does not start the abandoned load.
    await user.click(screen.getByRole("button", { name: "API key" }));
    await user.type(screen.getByLabelText("Your key"), "secret{Enter}");
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("opens the dialog from a rejected key message", async () => {
    stubNetwork({ claude: () => claudeError(401, "no") });
    const { user } = start();
    await load(user);
    await user.click(
      await screen.findByRole("button", { name: "Replace the key" }),
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("A key is saved");

    await user.type(screen.getByLabelText("Your key"), "other{Enter}");
    expect(screen.getByRole("button", { name: "API key" })).toHaveFocus();
  });
});

test("says when nothing can be remembered", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceededError");
  });
  render(<App />);
  expect(screen.getByText("Nothing will be remembered")).toBeInTheDocument();
});

test("offers a reload when the page cannot be shown", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  function Broken(): never {
    throw new Error("boom");
  }
  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Reload the page");
  expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
});
