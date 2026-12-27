import type { BoardItem } from "../board/columns.ts";
import { IssueTag, StateTag } from "./ItemTags.tsx";

type Props = { item: BoardItem; onOpen: (item: BoardItem) => void };

export function Card({ item, onOpen }: Props) {
  const blocked = item.state === "blocked";
  return (
    <button
      type="button"
      className={blocked ? "card blocked" : "card"}
      aria-haspopup="dialog"
      onClick={(event) => {
        // Safari does not focus clicked buttons; the dialog returns focus here.
        event.currentTarget.focus();
        onOpen(item);
      }}
    >
      <span className="card-title">{item.title}</span>
      {blocked && item.notes && (
        <span className="card-notes">{item.notes}</span>
      )}
      <span className="card-meta">
        {item.kind === "issue" && <IssueTag />}
        <StateTag item={item} />
      </span>
    </button>
  );
}
