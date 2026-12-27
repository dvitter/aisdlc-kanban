import { describe, expect, test } from "vitest";
import type { Board } from "../../../src/web/board/types.ts";
import { parseRepoUrl } from "../../../src/web/github/url.ts";
import { createAppStorage, KEYS } from "../../../src/web/storage/appStorage.ts";
import { createStore } from "../../../src/web/storage/store.ts";
import { item } from "./fakes.ts";

const app = () => createAppStorage(createStore());
const repo = (n: number) => `https://github.com/o/repo${n}`;
const BOARD: Board = {
  items: [item()],
  path: "STATUS.md",
  fileUrl: "https://github.com/o/r/blob/main/STATUS.md",
  loadedAt: 1,
};

describe("app storage", () => {
  test("keeps the last 10 URLs, newest first, without duplicates", () => {
    const storage = app();
    for (let n = 1; n <= 11; n++) storage.addRecent(repo(n));
    storage.addRecent("https://github.com/O/REPO5");

    expect(storage.recent()).toHaveLength(10);
    expect(storage.recent()[0]).toBe("https://github.com/O/REPO5");
    expect(storage.recent()).not.toContain(repo(5));
    expect(storage.recent()).not.toContain(repo(1));
  });

  test("keeps boards only while their URL is listed", () => {
    const storage = app();
    storage.saveBoard(repo(1), BOARD);
    expect(storage.board(repo(1))).toBeUndefined();

    storage.addRecent(repo(1));
    storage.saveBoard(repo(1), BOARD);
    expect(storage.board("https://github.com/o/REPO1")).toEqual(BOARD);

    for (let n = 2; n <= 11; n++) storage.addRecent(repo(n));
    expect(storage.board(repo(1))).toBeUndefined();
  });

  test("keeps what another tab saved", () => {
    const first = app();
    const second = app();
    first.addRecent(repo(1));
    second.addRecent(repo(2));
    first.saveBoard(repo(1), BOARD);
    second.saveBoard(repo(2), BOARD);

    expect(first.recent()).toEqual([repo(2), repo(1)]);
    expect(first.board(repo(1))).toEqual(BOARD);
    expect(first.board(repo(2))).toEqual(BOARD);
  });

  test("saves and removes the key, and remembers the mode", () => {
    const storage = app();
    expect(storage.theme()).toBe("dark");
    storage.saveTheme("light");
    storage.saveApiKey("secret");
    expect(app().theme()).toBe("light");
    expect(app().apiKey()).toBe("secret");
    storage.removeApiKey();
    expect(app().apiKey()).toBeUndefined();
  });

  test.each([
    ["not JSON", "{"],
    ["no version", '["a"]'],
    ["an old version", '{"v":0,"data":["a"]}'],
    ["the wrong shape", '{"v":1,"data":[1]}'],
  ])("ignores a saved value that has %s", (_name, text) => {
    window.localStorage.setItem(KEYS.recent, text);
    window.localStorage.setItem(KEYS.boards, text);
    expect(app().recent()).toEqual([]);
    expect(app().board(repo(1))).toBeUndefined();
  });

  test.each([
    [
      "blocked",
      () => {
        throw new Error("SecurityError");
      },
    ],
    [
      "full",
      () =>
        ({
          getItem: () => null,
          setItem: () => {
            throw new Error("QuotaExceededError");
          },
          removeItem: () => {},
        }) as unknown as Storage,
    ],
  ])("works for the visit when storage is %s", (_name, broken) => {
    const storage = createAppStorage(createStore(broken));
    expect(storage.isRemembering()).toBe(false);

    storage.addRecent(repo(1));
    storage.saveBoard(repo(1), BOARD);
    storage.saveApiKey("secret");
    expect(storage.board(repo(1))).toEqual(BOARD);
    expect(storage.apiKey()).toBe("secret");
    storage.removeApiKey();
    expect(storage.apiKey()).toBeUndefined();
  });
});

describe("parseRepoUrl", () => {
  test.each([
    "https://github.com/dvitter/aisdlc-kanban",
    "  github.com/dvitter/aisdlc-kanban/  ",
    "https://github.com/dvitter/aisdlc-kanban.git",
  ])("accepts %s", (input) => {
    expect(parseRepoUrl(input)?.url).toBe(
      "https://github.com/dvitter/aisdlc-kanban",
    );
  });

  test.each([
    "",
    "hello",
    "http://github.com/o/r",
    "https://gitlab.com/o/r",
    "https://github.com/o",
    "https://github.com/o/r/tree/main",
    "https://github.com/o/..",
    "https://github.com/o/r?tab=readme",
    "https://github.com.evil.com/o/r",
  ])("rejects %j", (input) => {
    expect(parseRepoUrl(input)).toBeNull();
  });
});
