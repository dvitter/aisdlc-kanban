export type Repo = { owner: string; repo: string; url: string };

export const DEFAULT_URL = "https://github.com/dvitter/aisdlc-kanban";

const REPO_URL =
  /^(?:https:\/\/)?github\.com\/([a-z0-9][a-z0-9-]*)\/([a-z0-9._-]+?)(?:\.git)?\/?$/i;

/** The repo a typed URL points at, or null if it is not a GitHub repo URL. */
export function parseRepoUrl(input: string): Repo | null {
  const [, owner, repo] = REPO_URL.exec(input.trim()) ?? [];
  if (!owner || !repo || repo === "." || repo === "..") return null;
  return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

/** URLs that differ only in letter case are the same repo. */
export function sameRepo(first: string, second: string): boolean {
  return first.toLowerCase() === second.toLowerCase();
}
