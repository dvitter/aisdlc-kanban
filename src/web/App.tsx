import { KeyRound, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Board } from "./components/Board.tsx";
import { SAMPLE_BOARD } from "./sample/sample.ts";

export function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="app">
      <header className="header">
        <h1>AI-SDLC Kanban</h1>
        <div className="header-actions">
          <button
            type="button"
            className="button icon-button"
            aria-label="API key"
          >
            <KeyRound aria-hidden="true" />
          </button>
          <button
            type="button"
            className="button icon-button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <ThemeIcon aria-hidden="true" />
          </button>
        </div>
      </header>
      <main>
        <Board board={SAMPLE_BOARD} />
      </main>
    </div>
  );
}
