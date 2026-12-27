import { ChevronDown } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  onPick: (url: string) => void;
};

export function UrlCombobox({ value, options, onChange, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const listId = `${id}-list`;
  const expanded = open && options.length > 0;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function pick(url: string) {
    close();
    onPick(url);
  }

  function move(step: number) {
    setOpen(true);
    const count = options.length;
    const from = expanded && active >= 0 ? active : step > 0 ? -1 : 0;
    setActive((from + step + count) % count);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (options.length) move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Escape") {
      close();
    } else if (event.key === "Enter") {
      const url = expanded ? options[active] : undefined;
      close();
      // Without a highlighted URL, Enter submits the form.
      if (url === undefined) return;
      event.preventDefault();
      pick(url);
    }
  }

  return (
    <div className="combo">
      <label htmlFor={id} className="visually-hidden">
        GitHub repo URL
      </label>
      <input
        ref={field}
        id={id}
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={
          expanded && active >= 0 ? `${id}-${active}` : undefined
        }
        type="text"
        inputMode="url"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          close();
          onChange(event.target.value);
        }}
        onKeyDown={onKeyDown}
        onBlur={close}
      />
      <button
        type="button"
        className="combo-toggle"
        aria-label="Show recent URLs"
        aria-expanded={expanded}
        disabled={options.length === 0}
        // Keeps focus in the field, so the list does not close first.
        onMouseDown={(event) => event.preventDefault()}
        // Safari does not focus clicked buttons, so the field takes focus and
        // closes the list when it loses it.
        onClick={() => {
          field.current?.focus();
          if (expanded) close();
          else setOpen(true);
        }}
      >
        <ChevronDown aria-hidden="true" />
      </button>
      <div
        id={listId}
        role="listbox"
        aria-label="Recent URLs"
        className="combo-list"
        hidden={!expanded}
      >
        {options.map((url, index) => (
          <div
            key={url}
            id={`${id}-${index}`}
            role="option"
            tabIndex={-1}
            aria-selected={index === active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(url)}
            onKeyDown={onKeyDown}
          >
            {url}
          </div>
        ))}
      </div>
    </div>
  );
}
