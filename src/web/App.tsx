import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Progress } from "./board/loadBoard.ts";
import { Board } from "./components/Board.tsx";
import { Header, KEY_BUTTON_ID } from "./components/Header.tsx";
import { KeyDialog } from "./components/KeyDialog.tsx";
import { Message } from "./components/Message.tsx";
import { useBoard } from "./components/useBoard.ts";
import { SAMPLE_BOARD } from "./sample/sample.ts";
import { createAppStorage } from "./storage/appStorage.ts";
import { createStore } from "./storage/store.ts";

const PROGRESS_TEXT: Record<Progress, string> = {
  finding: "Finding STATUS.md",
  reading: "Reading with Claude",
};

export function App() {
  const [storage] = useState(() => createAppStorage(createStore()));
  const view = useBoard(storage);
  const [theme, setTheme] = useState(storage.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    storage.saveTheme(next);
  }

  function openKeyFromMessage() {
    // Saving removes the message, so the dialog returns focus to the header.
    document.getElementById(KEY_BUTTON_ID)?.focus();
    view.openKey();
  }

  return (
    <div className="app">
      <Header
        url={view.url}
        recent={storage.recent()}
        theme={theme}
        onUrlChange={view.setUrl}
        onPick={view.show}
        onUpdate={view.update}
        onKey={view.openKey}
        onToggleTheme={toggleTheme}
      />
      <main>
        {!storage.isRemembering() && (
          <Message tone="info" title="Nothing will be remembered">
            <p>This browser's storage is full or unavailable.</p>
          </Message>
        )}
        {view.failure && (
          <Message tone="error" title={view.failure.title}>
            <p>{view.failure.detail}</p>
            {view.failure.keyAction && (
              <button
                type="button"
                className="button"
                onClick={openKeyFromMessage}
              >
                {view.failure.keyAction}
              </button>
            )}
          </Message>
        )}
        {/* Always present, so that screen readers announce each change. */}
        <p role="status" className="loading">
          {view.progress && (
            <>
              <LoaderCircle aria-hidden="true" />
              {PROGRESS_TEXT[view.progress]}
            </>
          )}
        </p>
        {view.board ? (
          // A new repo starts with completed items hidden and no card open.
          <Board key={view.board.fileUrl} board={view.board} />
        ) : (
          !view.progress && (
            <p className="notice">
              No saved board for this repo. Select Update to load it.
            </p>
          )
        )}
      </main>
      {view.keyOpen && (
        <KeyDialog
          hasKey={Boolean(storage.apiKey())}
          firstVisit={view.board === SAMPLE_BOARD}
          onSave={view.saveKey}
          onRemove={view.removeKey}
          onClose={view.closeKey}
        />
      )}
    </div>
  );
}
