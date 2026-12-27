import { KeyRound, Moon, RefreshCw, Sun } from "lucide-react";
import type { Theme } from "../storage/appStorage.ts";
import { UrlCombobox } from "./UrlCombobox.tsx";

export const KEY_BUTTON_ID = "key-button";

type Props = {
  url: string;
  recent: string[];
  theme: Theme;
  onUrlChange: (url: string) => void;
  onPick: (url: string) => void;
  onUpdate: () => void;
  onKey: () => void;
  onToggleTheme: () => void;
};

export function Header(props: Props) {
  const ThemeIcon = props.theme === "dark" ? Sun : Moon;
  const otherTheme = props.theme === "dark" ? "light" : "dark";
  return (
    <header className="header">
      <h1>AI-SDLC Kanban</h1>
      <form
        className="urlbar"
        onSubmit={(event) => {
          event.preventDefault();
          props.onUpdate();
        }}
      >
        <UrlCombobox
          value={props.url}
          options={props.recent}
          onChange={props.onUrlChange}
          onPick={props.onPick}
        />
        <button type="submit" className="button primary">
          <RefreshCw aria-hidden="true" />
          Update
        </button>
      </form>
      <div className="header-actions">
        <button
          id={KEY_BUTTON_ID}
          type="button"
          className="button icon-button"
          aria-label="API key"
          onClick={props.onKey}
        >
          <KeyRound aria-hidden="true" />
        </button>
        <button
          type="button"
          className="button icon-button"
          aria-label={`Switch to ${otherTheme} mode`}
          onClick={props.onToggleTheme}
        >
          <ThemeIcon aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
