import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type CSSProperties } from "react";
import {
  BOARD_STAGES,
  COLUMN_NAMES,
  groupItems,
  type BoardItem,
  type ColumnId,
} from "../board/columns.ts";
import type { Board as BoardData } from "../board/types.ts";
import { Card } from "./Card.tsx";
import { CardDialog } from "./CardDialog.tsx";
import { COLUMN_ICONS, stageColor } from "./columnMeta.ts";
import { StageTabs } from "./StageTabs.tsx";
import { useColumnScroll } from "./useColumnScroll.ts";

const LOAD_TIME = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function source({ loadedAt, path }: BoardData): string {
  return loadedAt === null
    ? `Sample, not live · ${path}`
    : `Loaded ${LOAD_TIME.format(loadedAt)} from ${path}`;
}

export function Board({ board }: { board: BoardData }) {
  const [showCompleted, setShowCompleted] = useState(false);
  const [open, setOpen] = useState<BoardItem | null>(null);

  const id = useId();
  const columnId = (column: ColumnId) => `${id}-${column}`;
  const grouped = groupItems(board.items);
  const columns: ColumnId[] = showCompleted
    ? [...BOARD_STAGES, "completed"]
    : [...BOARD_STAGES];
  const counts = Object.fromEntries(
    Object.entries(grouped).map(([column, items]) => [column, items.length]),
  ) as Record<ColumnId, number>;
  const { scroller, selected, select, onScroll } = useColumnScroll(columns);
  const CompletedIcon = showCompleted ? EyeOff : Eye;

  return (
    <div
      className="board"
      style={{ "--columns": columns.length } as CSSProperties}
    >
      <div className="toolbar">
        <span>{source(board)}</span>
        <button
          type="button"
          className="button"
          onClick={() => setShowCompleted(!showCompleted)}
        >
          <CompletedIcon aria-hidden="true" />
          {showCompleted ? "Hide" : "Show"} completed ({counts.completed})
        </button>
      </div>
      {board.items.length === 0 && (
        <p className="notice">No stories or issues were found in this file.</p>
      )}
      <StageTabs
        columns={columns}
        counts={counts}
        selected={selected}
        onSelect={select}
        columnId={columnId}
      />
      <div className="board-scroller" ref={scroller} onScroll={onScroll}>
        {/* Screen readers get the same names and counts from the columns. */}
        <ol className="pipeline" aria-hidden="true">
          {columns.map((column) => {
            const Icon = COLUMN_ICONS[column];
            return (
              <li key={column} style={stageColor(column)}>
                <Icon />
                <span>{COLUMN_NAMES[column]}</span>
                <b>{counts[column]}</b>
              </li>
            );
          })}
        </ol>
        <div className="columns">
          {columns.map((column) => (
            <section
              key={column}
              id={columnId(column)}
              data-column={column}
              className="column"
              style={stageColor(column)}
              aria-label={`${COLUMN_NAMES[column]}, ${counts[column]} ${counts[column] === 1 ? "item" : "items"}`}
            >
              <h2 className="column-name">{COLUMN_NAMES[column]}</h2>
              {grouped[column].map((item) => (
                <Card key={item.id} item={item} onOpen={setOpen} />
              ))}
              {counts[column] === 0 && (
                <p className="empty">No items in this stage</p>
              )}
            </section>
          ))}
        </div>
      </div>
      {open && (
        <CardDialog item={open} source={board} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
