import { describe, expect, test, vi } from "vitest";
import {
  findStatusFile,
  SIZE_LIMIT,
} from "../../../src/web/github/statusFile.ts";
import { parseRepoUrl } from "../../../src/web/github/url.ts";
import {
  fileReply,
  githubRoutes,
  json,
  REPO_API,
  type Route,
} from "./fakes.ts";

const REPO = parseRepoUrl("https://github.com/o/r")!;
const info: Route = () => json({ default_branch: "trunk" });
const tree =
  (paths: string[], truncated = false): Route =>
  () =>
    json({ tree: paths.map((path) => ({ path, type: "blob" })), truncated });

function stub(routes: Record<string, Route>) {
  const reply = githubRoutes({ "": info, ...routes });
  const fetch = vi.fn(async (url: string) => reply(url));
  vi.stubGlobal("fetch", fetch);
  return () => fetch.mock.calls.map(([url]) => url.slice(REPO_API.length));
}

describe("findStatusFile", () => {
  test("reads docs/STATUS.md from the default branch first", async () => {
    const calls = stub({
      "/contents/docs/STATUS.md": () => fileReply("# Café status"),
    });
    await expect(findStatusFile(REPO)).resolves.toEqual({
      path: "docs/STATUS.md",
      text: "# Café status",
      fileUrl: "https://github.com/o/r/blob/trunk/docs/STATUS.md",
    });
    expect(calls()).toEqual(["", "/contents/docs/STATUS.md?ref=trunk"]);
  });

  test("then the root", async () => {
    stub({ "/contents/STATUS.md": () => fileReply("root") });
    await expect(findStatusFile(REPO)).resolves.toMatchObject({
      path: "STATUS.md",
      text: "root",
    });
  });

  test("then the shortest path anywhere, alphabetical on a tie", async () => {
    const calls = stub({
      "/git/trees/trunk": tree([
        "aa/bb/STATUS.md",
        "zz/STATUS.md",
        "my%20/status.md",
        "b c/STATUS.md",
        "x/NOTSTATUS.md",
        "ab/STATUS.md",
      ]),
      "/contents/ab/STATUS.md": () => fileReply("deep"),
    });
    await expect(findStatusFile(REPO)).resolves.toMatchObject({
      path: "ab/STATUS.md",
    });
    expect(calls()).toHaveLength(5);
  });

  test("escapes the path it fetches", async () => {
    stub({
      "/git/trees/trunk": tree(["a b#/STATUS.md"]),
      "/contents/a%20b%23/STATUS.md": () => fileReply("x"),
    });
    await expect(findStatusFile(REPO)).resolves.toMatchObject({
      fileUrl: "https://github.com/o/r/blob/trunk/a%20b%23/STATUS.md",
    });
  });

  test.each([false, true])(
    "reports no file, with incomplete search %s",
    async (truncated) => {
      stub({ "/git/trees/trunk": tree(["README.md"], truncated) });
      await expect(findStatusFile(REPO)).rejects.toMatchObject({
        problem: "no-status",
        searchIncomplete: truncated,
      });
    },
  );

  test("treats an empty repo as having no file", async () => {
    stub({ "/git/trees/trunk": () => json({ message: "empty" }, 409) });
    await expect(findStatusFile(REPO)).rejects.toMatchObject({
      problem: "no-status",
    });
  });

  test("reports a missing or private repo", async () => {
    stub({ "": () => json({ message: "Not Found" }, 404) });
    await expect(findStatusFile(REPO)).rejects.toMatchObject({
      problem: "repo-not-found",
    });
  });

  test("refuses a file over the size limit", async () => {
    stub({
      "/contents/docs/STATUS.md": () => fileReply("x", SIZE_LIMIT + 1),
    });
    await expect(findStatusFile(REPO)).rejects.toMatchObject({
      problem: "too-large",
    });
  });

  test.each([
    [
      403,
      { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "2000" },
      2_000_000,
    ],
    [429, { "retry-after": "60" }, 61_000],
    [429, {}, undefined],
  ])(
    "reports a rate limit from status %i",
    async (status, headers, resetAt) => {
      vi.useFakeTimers({ now: 1000 });
      stub({ "": () => json({}, status, headers as Record<string, string>) });
      await expect(findStatusFile(REPO)).rejects.toMatchObject({
        problem: "rate-limit",
        resetAt,
      });
    },
  );

  test.each<[string, Route]>([
    ["a failed connection", () => Promise.reject(new TypeError("offline"))],
    ["a server error", () => json({}, 500)],
    ["a refusal that is not a rate limit", () => json({}, 403)],
    ["a reply that is not JSON", () => new Response("<html>")],
    ["a reply of the wrong shape", () => json({ name: "r" })],
  ])("reports %s as a network problem", async (_name, route) => {
    stub({ "": route });
    await expect(findStatusFile(REPO)).rejects.toMatchObject({
      problem: "network",
    });
  });

  test("passes a cancellation through", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("aborted")));
    const reason = new Error("cancelled");
    await expect(findStatusFile(REPO, AbortSignal.abort(reason))).rejects.toBe(
      reason,
    );
  });
});
