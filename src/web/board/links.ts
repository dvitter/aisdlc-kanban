/**
 * The address a link from the status file may open, or null if it is not safe.
 * Relative targets resolve against the file's page on github.com; a leading
 * slash means the root of the repo, as it does on GitHub.
 */
export function safeLink(
  target: string,
  { fileUrl, path }: { fileUrl: string; path: string },
): string | null {
  const fromRoot = target.startsWith("/") && !target.startsWith("//");
  try {
    // The repo root is one folder up for each folder in the file's path.
    const depth = path.split("/").length - 1;
    const url = fromRoot
      ? new URL(target.slice(1), new URL(`./${"../".repeat(depth)}`, fileUrl))
      : new URL(target, fileUrl);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
