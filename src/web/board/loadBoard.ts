import { readStatusFile } from "../ai/request.ts";
import { findStatusFile } from "../github/statusFile.ts";
import type { Repo } from "../github/url.ts";
import type { Board } from "./types.ts";

export type Progress = "finding" | "reading";

type Options = {
  signal: AbortSignal;
  onProgress: (progress: Progress) => void;
};

export async function loadBoard(
  repo: Repo,
  apiKey: string,
  { signal, onProgress }: Options,
): Promise<Board> {
  onProgress("finding");
  const { path, text, fileUrl } = await findStatusFile(repo, signal);
  signal.throwIfAborted();
  onProgress("reading");
  const items = await readStatusFile(text, apiKey, signal);
  return { items, path, fileUrl, loadedAt: Date.now() };
}
