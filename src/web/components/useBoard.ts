import { useEffect, useRef, useState } from "react";
import {
  BAD_URL,
  describeFailure,
  MISSING_KEY,
  UNREACHABLE,
  type Failure,
} from "../board/failure.ts";
import { loadBoard, type Progress } from "../board/loadBoard.ts";
import type { Board } from "../board/types.ts";
import {
  DEFAULT_URL,
  parseRepoUrl,
  sameRepo,
  type Repo,
} from "../github/url.ts";
import { SAMPLE_BOARD } from "../sample/sample.ts";
import type { AppStorage } from "../storage/appStorage.ts";

export const TIMEOUT_MS = 30_000;

function initialView(storage: AppStorage) {
  const url = storage.selected() ?? DEFAULT_URL;
  const firstVisit = storage.recent().length === 0 && !storage.apiKey();
  const board: Board | null =
    storage.board(url) ?? (firstVisit ? SAMPLE_BOARD : null);
  return { url, board, firstVisit };
}

/** The selected repo's board, and loading it. */
export function useBoard(storage: AppStorage) {
  const [initial] = useState(() => initialView(storage));
  const [url, setUrl] = useState(initial.url);
  const [board, setBoard] = useState(initial.board);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [keyOpen, setKeyOpen] = useState(initial.firstVisit);
  /** The repo to load once a key is saved. */
  const waiting = useRef<Repo | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  function cancel() {
    request.current?.abort();
    request.current = null;
    waiting.current = null;
    setProgress(null);
    setFailure(null);
  }

  /** Selects a repo and shows what is saved for it, without fetching. */
  function show(next: string) {
    cancel();
    setUrl(next);
    storage.select(next);
    setBoard((current) => {
      // The sample stands in for this project's repo until it is loaded.
      const sample =
        current === SAMPLE_BOARD && sameRepo(next, DEFAULT_URL)
          ? SAMPLE_BOARD
          : null;
      return storage.board(next) ?? sample;
    });
  }

  async function load(repo: Repo, apiKey: string) {
    const controller = new AbortController();
    request.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);
    const isCurrent = () => request.current === controller;
    try {
      const loaded = await loadBoard(repo, apiKey, {
        signal: controller.signal,
        onProgress: (next) => {
          if (isCurrent()) setProgress(next);
        },
      });
      if (!isCurrent()) return;
      storage.saveBoard(repo.url, loaded);
      setBoard(loaded);
    } catch (error) {
      if (!isCurrent()) return;
      setFailure(timedOut ? UNREACHABLE : describeFailure(error));
    } finally {
      clearTimeout(timer);
      if (isCurrent()) setProgress(null);
    }
  }

  function update() {
    const repo = parseRepoUrl(url);
    if (!repo) {
      cancel();
      setFailure(BAD_URL);
      return;
    }
    storage.addRecent(repo.url);
    show(repo.url);
    const apiKey = storage.apiKey();
    if (apiKey) {
      void load(repo, apiKey);
      return;
    }
    waiting.current = repo;
    setFailure(MISSING_KEY);
    setKeyOpen(true);
  }

  function saveKey(apiKey: string) {
    storage.saveApiKey(apiKey);
    setKeyOpen(false);
    setFailure(null);
    const repo = waiting.current;
    waiting.current = null;
    if (repo) void load(repo, apiKey);
  }

  function removeKey() {
    cancel();
    storage.removeApiKey();
    setKeyOpen(false);
  }

  function closeKey() {
    waiting.current = null;
    setKeyOpen(false);
  }

  return {
    url,
    setUrl,
    board,
    progress,
    failure,
    keyOpen,
    openKey: () => setKeyOpen(true),
    closeKey,
    saveKey,
    removeKey,
    show,
    update,
  };
}
