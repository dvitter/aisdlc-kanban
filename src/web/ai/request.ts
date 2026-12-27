import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { ReplySchema, type Item } from "./items.ts";
import { SYSTEM_PROMPT, userMessage } from "./prompt.ts";

const MODEL = "claude-haiku-5-5";
const MAX_TOKENS = 16_000;
const API_URL = "https://api.anthropic.com";

export type AiProblem = "rejected-key" | "service" | "unusable" | "network";

export class AiError extends Error {
  readonly problem: AiProblem;

  constructor(problem: AiProblem, detail = "") {
    super(detail);
    this.name = "AiError";
    this.problem = problem;
  }
}

/** What Claude reported, without the status code and JSON around it. */
function reportedMessage(error: InstanceType<typeof Anthropic.APIError>) {
  const body = error.error as { error?: { message?: unknown } } | undefined;
  const message = body?.error?.message;
  return typeof message === "string" ? message : `Error ${error.status}`;
}

function toAiError(error: unknown, apiKey: string): unknown {
  if (error instanceof Anthropic.APIUserAbortError) return error;
  if (error instanceof Anthropic.APIConnectionError) {
    return new AiError("network");
  }
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError
  ) {
    return new AiError("rejected-key");
  }
  if (error instanceof Anthropic.APIError) {
    // The key must never reach the screen, whatever the reply says.
    const detail = reportedMessage(error).replaceAll(apiKey, "[key]");
    return new AiError("service", detail);
  }
  return error;
}

function parseReply(message: Anthropic.Message): Item[] {
  if (message.stop_reason !== "end_turn") throw new AiError("unusable");
  const text = message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new AiError("unusable");
  }
  const reply = ReplySchema.safeParse(json);
  if (!reply.success) throw new AiError("unusable");
  return reply.data.items;
}

/** Sends one request and returns the items Claude found in the file. */
export async function readStatusFile(
  fileText: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<Item[]> {
  const client = new Anthropic({
    apiKey,
    baseURL: API_URL,
    // A retry would wait out the app's timeout and hide what Claude reported.
    maxRetries: 0,
    // The user's own key, used from their own browser.
    dangerouslyAllowBrowser: true,
  });
  let message: Anthropic.Message;
  try {
    message = await client.messages.create(
      {
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage(fileText) }],
        output_config: {
          effort: "low",
          format: zodOutputFormat(ReplySchema),
        },
      },
      { signal },
    );
  } catch (error) {
    throw toAiError(error, apiKey);
  }
  return parseReply(message);
}
