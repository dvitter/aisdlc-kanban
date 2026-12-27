/**
 * The address a link from the status file may open, or null if it is not safe.
 * Relative targets resolve against the file's page on github.com; a leading
 * slash means the root of the repo, as it does on GitHub.
 */
export function safeLink(target: string, fileUrl: string): string | null {
  const repoRoot = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\//.exec(
    fileUrl,
  )?.[0];
  const fromRoot = target.startsWith("/") && !target.startsWith("//");
  try {
    const url =
      fromRoot && repoRoot
        ? new URL(target.slice(1), repoRoot)
        : new URL(target, fileUrl);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
