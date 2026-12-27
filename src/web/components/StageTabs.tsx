import { useEffect, useRef, type KeyboardEvent } from "react";
import { COLUMN_NAMES, type ColumnId } from "../board/columns.ts";
import { stageColor } from "./columnMeta.ts";

type Props = {
  columns: readonly ColumnId[];
  counts: Record<ColumnId, number>;
  selected: ColumnId;
  onSelect: (column: ColumnId) => void;
};

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export function StageTabs({ columns, counts, selected, onSelect }: Props) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [selected]);

  function onKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const index =
      (columns.indexOf(selected) + step + columns.length) % columns.length;
    const next = columns[index];
    if (!next) return;
    onSelect(next);
    list.current?.querySelectorAll("button")[index]?.focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label="Stages" ref={list}>
      {columns.map((column) => (
        <button
          key={column}
          type="button"
          role="tab"
          className="tab"
          style={stageColor(column)}
          aria-selected={column === selected}
          tabIndex={column === selected ? 0 : -1}
          onClick={() => onSelect(column)}
          onKeyDown={onKeyDown}
        >
          {COLUMN_NAMES[column]} <span>{counts[column]}</span>
        </button>
      ))}
    </div>
  );
}
