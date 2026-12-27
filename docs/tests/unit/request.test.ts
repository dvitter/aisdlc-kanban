import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, test, vi } from "vitest";
import { readStatusFile } from "../../../src/web/ai/request.ts";
import { claudeError, claudeItems, claudeReply, item, json } from "./fakes.ts";

const KEY = "test-key";

function stubFetch(reply: () => Response | Promise<Response>) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => reply());
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

describe("readStatusFile", () => {
  test("returns the items and sends the file as data", async () => {
    const items = [item({ title: "Ship it" })];
    const fetch = stubFetch(() => claudeItems(items));

    await expect(readStatusFile("# Status", KEY)).resolves.toEqual(items);

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(String(url)).toBe("https://api.anthropic.com/v1/messages");
    expect(new Headers(init?.headers).get("authorization")).toBe(
      `Bearer ${KEY}`,
    );
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe("claude-haiku-5-5");
    expect(body.output_config.effort).toBe("low");
    expect(body.output_config.format.type).toBe("json_schema");
    expect(body.messages[0].content).toBe(
      "<status_file>\n# Status\n</status_file>",
    );
    expect(body.system).not.toContain("# Status");
    expect(body.tools).toBeUndefined();
  });

  test.each([
    ["a refusal", () => claudeReply("", "refusal")],
    ["a cut-off reply", () => claudeReply('{"items":[', "max_tokens")],
    ["text that is not JSON", () => claudeReply("sorry")],
    ["JSON of the wrong shape", () => claudeReply('{"items":[{}]}')],
  ])("rejects %s as unusable", async (_name, reply) => {
    stubFetch(reply);
    await expect(readStatusFile("x", KEY)).rejects.toMatchObject({
      problem: "unusable",
    });
  });

  test.each([401, 403])("reports status %i as a rejected key", async (code) => {
    stubFetch(() => claudeError(code, "invalid x-api-key"));
    await expect(readStatusFile("x", KEY)).rejects.toMatchObject({
      problem: "rejected-key",
    });
  });

  test.each([400, 429, 529])(
    "passes on what Claude reported for status %i",
    async (code) => {
      stubFetch(() => claudeError(code, `Trouble with ${KEY}`));
      await expect(readStatusFile("x", KEY)).rejects.toMatchObject({
        problem: "service",
        message: "Trouble with [key]",
      });
    },
  );

  test("does not wait and retry when Claude is rate limited", async () => {
    const fetch = stubFetch(() =>
      json(
        { type: "error", error: { type: "rate_limit_error", message: "Slow" } },
        429,
        { "retry-after": "60" },
      ),
    );
    await expect(readStatusFile("x", KEY)).rejects.toMatchObject({
      problem: "service",
      message: "Slow",
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("reports a failed connection", async () => {
    stubFetch(() => Promise.reject(new TypeError("offline")));
    await expect(readStatusFile("x", KEY)).rejects.toMatchObject({
      problem: "network",
    });
  });

  test("passes a cancellation through", async () => {
    stubFetch(() => claudeItems([]));
    const controller = new AbortController();
    controller.abort();
    await expect(
      readStatusFile("x", KEY, controller.signal),
    ).rejects.toBeInstanceOf(Anthropic.APIUserAbortError);
  });
});
