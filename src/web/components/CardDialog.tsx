import type { Item } from "../ai/items.ts";
import { stageName } from "../board/columns.ts";
import { safeLink } from "../board/links.ts";
import type { Board } from "../board/types.ts";
import { Dialog } from "./Dialog.tsx";
import { StateTag } from "./ItemTags.tsx";

type Source = Pick<Board, "fileUrl" | "path">;
type Props = { item: Item; source: Source; onClose: () => void };

function Links({ item, source }: { item: Item; source: Source }) {
  // The same link can be listed twice.
  const links = new Map(
    item.links.map((link) => [`${link.label} ${link.target}`, link]),
  );
  if (links.size === 0) return "None";
  return (
    <ul className="links">
      {Array.from(links, ([key, { label, target }]) => {
        const url = safeLink(target, source);
        return (
          <li key={key}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                {label || target}
              </a>
            ) : (
              `${label} (${target})`
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function CardDialog({ item, source, onClose }: Props) {
  return (
    <Dialog title={item.title} onClose={onClose}>
      <dl className="details">
        <dt>Type</dt>
        <dd>{item.kind === "issue" ? "Issue" : "Story"}</dd>
        <dt>Stage</dt>
        <dd>{stageName(item.stage)}</dd>
        <dt>State</dt>
        <dd>
          <StateTag item={item} />
        </dd>
        <dt>Notes</dt>
        <dd>{item.notes || "None"}</dd>
        <dt>Links</dt>
        <dd>
          <Links item={item} source={source} />
        </dd>
      </dl>
    </Dialog>
  );
}
