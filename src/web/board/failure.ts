// What each failed load says: what happened, and what to do next.
import { AiError, type AiProblem } from "../ai/request.ts";
import {
  GitHubError,
  SIZE_LIMIT,
  type GitHubProblem,
} from "../github/statusFile.ts";

export type Failure = {
  title: string;
  detail: string;
  /** Label of a button that opens the API key dialog. */
  keyAction?: string;
};

export const BAD_URL: Failure = {
  title: "The URL was not understood",
  detail: "Use the form https://github.com/owner/repo.",
};

export const MISSING_KEY: Failure = {
  title: "A Claude API key is needed to read the file",
  detail: "Add your key, then the board can load.",
  keyAction: "Add a key",
};

export const UNREACHABLE: Failure = {
  title: "The service could not be reached",
  detail: "Check your connection and try again.",
};

const UNREADABLE: Failure = {
  title: "The file could not be read",
  detail: "Try again.",
};

const RESET_TIME = new Intl.DateTimeFormat("en-US", { timeStyle: "short" });

const GITHUB: Record<GitHubProblem, (error: GitHubError) => Failure> = {
  "repo-not-found": () => ({
    title: "Repository not found",
    detail:
      "It may be private, or the URL may be wrong. Only public repos work. Check the URL or choose another.",
  }),
  "no-status": ({ searchIncomplete }) => ({
    title: "No STATUS.md was found",
    detail: `${
      searchIncomplete
        ? "The repo is too large to search completely, so it may have one elsewhere. "
        : ""
    }Add docs/STATUS.md or choose another repo.`,
  }),
  "too-large": () => ({
    title: "STATUS.md is too large",
    detail: `It is over the ${SIZE_LIMIT / 1024} KB limit. Choose another repo or shorten the file.`,
  }),
  "rate-limit": ({ resetAt }) => ({
    title: "GitHub's hourly limit is reached",
    detail: resetAt
      ? `Try again after ${RESET_TIME.format(resetAt)}.`
      : "Try again later.",
  }),
  network: () => UNREACHABLE,
};

const CLAUDE: Record<AiProblem, (error: AiError) => Failure> = {
  "rejected-key": () => ({
    title: "Claude did not accept the API key",
    detail: "Replace the key, then select Update.",
    keyAction: "Replace the key",
  }),
  service: ({ message }) => ({
    title: "Claude could not take the request",
    detail: `Claude reported: ${message} Wait and try again, or check your account.`,
  }),
  unusable: () => UNREADABLE,
  network: () => UNREACHABLE,
};

export function describeFailure(error: unknown): Failure {
  if (error instanceof GitHubError) return GITHUB[error.problem](error);
  if (error instanceof AiError) return CLAUDE[error.problem](error);
  return UNREADABLE;
}
