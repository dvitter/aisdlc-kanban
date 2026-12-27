// Finds and fetches STATUS.md through the GitHub REST API, without sign-in.
import { z } from "zod";
import type { Repo } from "./url.ts";

const API = "https://api.github.com";
const FILE_NAME = "STATUS.md";
const FIRST_PATHS = ["docs/STATUS.md", FILE_NAME];
export const SIZE_LIMIT = 200 * 1024;

export type GitHubProblem =
  "repo-not-found" | "no-status" | "too-large" | "rate-limit" | "network";

export class GitHubError extends Error {
  readonly problem: GitHubProblem;
  /** When the rate limit resets, in milliseconds since 1970. */
  readonly resetAt?: number;
  /** True if the repo was too big to search completely. */
  readonly searchIncomplete: boolean;

  constructor(
    problem: GitHubProblem,
    extra: { resetAt?: number; searchIncomplete?: boolean } = {},
  ) {
    super(problem);
    this.name = "GitHubError";
    this.problem = problem;
    this.resetAt = extra.resetAt;
    this.searchIncomplete = extra.searchIncomplete ?? false;
  }
}

export type StatusFile = { path: string; text: string; fileUrl: string };

const RepoSchema = z.object({ default_branch: z.string() });

const FileSchema = z.object({
  type: z.literal("file"),
  size: z.number(),
  content: z.string(),
});

const TreeSchema = z.object({
  tree: z.array(z.object({ path: z.string(), type: z.string() })),
  truncated: z.boolean(),
});

function rateLimit(response: Response): GitHubError | null {
  if (response.status !== 403 && response.status !== 429) return null;
  const retryAfter = response.headers.get("retry-after");
  const exhausted = response.headers.get("x-ratelimit-remaining") === "0";
  if (!exhausted && !retryAfter && response.status !== 429) return null;
  const reset = response.headers.get("x-ratelimit-reset");
  let resetAt: number | undefined;
  if (retryAfter) resetAt = Date.now() + Number(retryAfter) * 1000;
  else if (reset) resetAt = Number(reset) * 1000;
  return new GitHubError("rate-limit", { resetAt });
}

/** The reply's JSON, or null if GitHub says it is not there. */
async function get(path: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(API + path, {
      headers: { Accept: "application/vnd.github+json" },
      signal,
    });
  } catch {
    signal?.throwIfAborted();
    throw new GitHubError("network");
  }
  // 409 is GitHub's answer for the tree of an empty repo.
  if (response.status === 404 || response.status === 409) return null;
  if (!response.ok) throw rateLimit(response) ?? new GitHubError("network");
  try {
    return await response.json();
  } catch {
    signal?.throwIfAborted();
    throw new GitHubError("network");
  }
}

function checked<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw new GitHubError("network");
  return result.data;
}

function encodePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function decode(base64: string): string {
  const binary = atob(base64.replaceAll("\n", ""));
  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0)),
  );
}

/** Fewest characters first, then alphabetical. */
function shortestFirst(first: string, second: string) {
  return first.length - second.length || (first < second ? -1 : 1);
}

export async function findStatusFile(
  { owner, repo }: Repo,
  signal?: AbortSignal,
): Promise<StatusFile> {
  const base = `/repos/${owner}/${repo}`;
  const info = await get(base, signal);
  if (info === null) throw new GitHubError("repo-not-found");
  const branch = checked(RepoSchema, info).default_branch;

  /** The file at a path, or null if there is no such file. */
  async function fetchFile(path: string): Promise<StatusFile | null> {
    const body = await get(
      `${base}/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`,
      signal,
    );
    const file = FileSchema.safeParse(body);
    if (!file.success) return null;
    if (file.data.size > SIZE_LIMIT) throw new GitHubError("too-large");
    return {
      path,
      text: decode(file.data.content),
      fileUrl: `https://github.com/${owner}/${repo}/blob/${encodePath(branch)}/${encodePath(path)}`,
    };
  }

  for (const path of FIRST_PATHS) {
    const file = await fetchFile(path);
    if (file) return file;
  }

  const body = await get(
    `${base}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    signal,
  );
  const tree =
    body === null ? { tree: [], truncated: false } : checked(TreeSchema, body);
  const [path] = tree.tree
    .filter(
      (entry) =>
        entry.type === "blob" && entry.path.split("/").at(-1) === FILE_NAME,
    )
    .map((entry) => entry.path)
    .sort(shortestFirst);
  const file = path === undefined ? null : await fetchFile(path);
  if (file) return file;
  throw new GitHubError("no-status", { searchIncomplete: tree.truncated });
}
