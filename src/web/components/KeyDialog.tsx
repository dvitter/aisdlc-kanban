import { useId, useState, type FormEvent } from "react";
import { Dialog } from "./Dialog.tsx";

const CONSOLE_URL = "https://platform.claude.com/settings/keys";

type Props = {
  hasKey: boolean;
  /** On a first visit, closing the dialog is offered as viewing the sample. */
  firstVisit: boolean;
  onSave: (key: string) => void;
  onRemove: () => void;
  onClose: () => void;
};

export function KeyDialog(props: Props) {
  const [key, setKey] = useState("");
  const id = useId();

  function save(event: FormEvent) {
    event.preventDefault();
    if (key.trim()) props.onSave(key.trim());
  }

  return (
    <Dialog title="Claude API key" onClose={props.onClose}>
      <form onSubmit={save}>
        <p>
          Claude reads the status file using your own API key.{" "}
          <a href={CONSOLE_URL} target="_blank" rel="noopener noreferrer">
            Get a key in the Claude Console
          </a>
          .
        </p>
        <p className="hint">
          The key is saved in this browser and sent only to the Claude API. You
          can remove it here at any time. Use a key with a spending limit.
        </p>
        {props.hasKey && (
          <p className="hint">A key is saved. Enter a new one to replace it.</p>
        )}
        <label htmlFor={id}>Your key</label>
        <input
          id={id}
          className="text-input"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={key}
          onChange={(event) => setKey(event.target.value)}
        />
        <div className="dialog-actions">
          {props.hasKey && (
            <button
              type="button"
              className="button danger"
              onClick={props.onRemove}
            >
              Remove key
            </button>
          )}
          {props.firstVisit && (
            <button type="button" className="button" onClick={props.onClose}>
              View sample board
            </button>
          )}
          <button type="submit" className="button primary">
            Save key
          </button>
        </div>
      </form>
    </Dialog>
  );
}
