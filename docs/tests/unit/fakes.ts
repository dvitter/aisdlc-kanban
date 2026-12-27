// Stand-ins for the GitHub and Claude APIs.
import type { Item } from "../../../src/web/ai/items.ts";

export function item(overrides: Partial<Item> = {}): Item {
  return {
    kind: "story",
    title: "A story",
    stage: "plan",
    state: "not_started",
    stateText: "Not started",
    notes: "",
    links: [],
    ...overrides,
  };
}

export function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

export function claudeReply(text: string, stopReason = "end_turn") {
  return json({
    id: "msg_1",
    type: "message",
    role: "assistant",
    model: "claude-haiku-5-5",
    content: [{ type: "text", text }],
    stop_reason: stopReason,
    stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  });
}

export function claudeItems(items: Item[]) {
  return claudeReply(JSON.stringify({ items }));
}

export function claudeError(status: number, message: string) {
  return json(
    { type: "error", error: { type: "api_error", message } },
    status,
    { "x-should-retry": "false" },
  );
}
