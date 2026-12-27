import { useRef, useState } from "react";
import type { ColumnId } from "../board/columns.ts";

/** Keeps the phone tabs and the swiped column in step. */
export function useColumnScroll(columns: readonly ColumnId[]) {
  const scroller = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState<ColumnId>("plan");
  // Completed can be hidden while its tab is selected.
  const selected = columns.includes(chosen)
    ? chosen
    : (columns.at(-1) ?? chosen);

  const sections = () =>
    Array.from(
      scroller.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [],
    );

  function select(column: ColumnId) {
    setChosen(column);
    const all = sections();
    const target = all[columns.indexOf(column)];
    if (target && all[0]) {
      scroller.current?.scrollTo?.({
        left: target.offsetLeft - all[0].offsetLeft,
      });
    }
  }

  function onScroll() {
    const box = scroller.current;
    const all = sections();
    if (!box || !all[0]) return;
    const first = all[0].offsetLeft;
    const distances = all.map((section) =>
      Math.abs(section.offsetLeft - first - box.scrollLeft),
    );
    // The last column cannot scroll fully to the start, so the end selects it.
    const atEnd =
      box.scrollLeft > 0 &&
      box.scrollLeft >= box.scrollWidth - box.clientWidth - 2;
    const index = atEnd
      ? all.length - 1
      : distances.indexOf(Math.min(...distances));
    const column = columns[index];
    if (column) setChosen(column);
  }

  return { scroller, selected, select, onScroll };
}
