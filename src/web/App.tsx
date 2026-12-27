import { useEffect, useState } from "react";
import type { Board as BoardData } from "./board/types.ts";
import { Board } from "./components/Board.tsx";
import { Header } from "./components/Header.tsx";
import { KeyDialog } from "./components/KeyDialog.tsx";
import { Message } from "./components/Message.tsx";
import { DEFAULT_URL, parseRepoUrl } from "./github/url.ts";
import { SAMPLE_BOARD } from "./sample/sample.ts";
import { createAppStorage, type AppStorage } from "./storage/appStorage.ts";
import { createStore } from "./storage/store.ts";

function initialView(storage: AppStorage) {
  const url = storage.selected() ?? DEFAULT_URL;
  const firstVisit = storage.recent().length === 0 && !storage.apiKey();
  const board: BoardData | null =
    storage.board(url) ?? (firstVisit ? SAMPLE_BOARD : null);
  return { url, board, firstVisit };
}

export function App() {
  const [storage] = useState(() => createAppStorage(createStore()));
  const [initial] = useState(() => initialView(storage));
  const [url, setUrl] = useState(initial.url);
  const [board, setBoard] = useState(initial.board);
  const [theme, setTheme] = useState(storage.theme);
  const [badUrl, setBadUrl] = useState(false);
  const [keyOpen, setKeyOpen] = useState(initial.firstVisit);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function show(next: string) {
    setUrl(next);
    setBadUrl(false);
    storage.select(next);
    setBoard(storage.board(next) ?? null);
  }

  function update() {
    const repo = parseRepoUrl(url);
    if (!repo) {
      setBadUrl(true);
      return;
    }
    storage.addRecent(repo.url);
    show(repo.url);
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    storage.saveTheme(next);
  }

  return (
    <div className="app">
      <Header
        url={url}
        recent={storage.recent()}
        theme={theme}
        onUrlChange={setUrl}
        onPick={show}
        onUpdate={update}
        onKey={() => setKeyOpen(true)}
        onToggleTheme={toggleTheme}
      />
      <main>
        {!storage.isRemembering() && (
          <Message tone="info" title="Nothing will be remembered">
            <p>This browser's storage is full or unavailable.</p>
          </Message>
        )}
        {badUrl && (
          <Message tone="error" title="The URL was not understood">
            <p>Use the form https://github.com/owner/repo.</p>
          </Message>
        )}
        {board ? (
          // A new repo starts with completed items hidden and no card open.
          <Board key={board.fileUrl} board={board} />
        ) : (
          <p className="notice">
            No saved board for this repo. Select Update to load it.
          </p>
        )}
      </main>
      {keyOpen && (
        <KeyDialog
          hasKey={Boolean(storage.apiKey())}
          firstVisit={board === SAMPLE_BOARD}
          onSave={(key) => {
            storage.saveApiKey(key);
            setKeyOpen(false);
          }}
          onRemove={() => {
            storage.removeApiKey();
            setKeyOpen(false);
          }}
          onClose={() => setKeyOpen(false)}
        />
      )}
    </div>
  );
}
