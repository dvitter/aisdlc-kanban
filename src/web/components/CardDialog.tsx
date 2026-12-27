import type { Item } from "../ai/items.ts";
import { stageName } from "../board/columns.ts";
import { safeLink } from "../board/links.ts";
import { Dialog } from "./Dialog.tsx";
import { StateTag } from "./ItemTags.tsx";

type Props = { item: Item; fileUrl: string; onClose: () => void };

function Links({ item, fileUrl }: { item: Item; fileUrl: string }) {
  if (item.links.length === 0) return "None";
  return (
    <ul className="links">
      {item.links.map(({ label, target }) => {
        const url = safeLink(target, fileUrl);
        return (
          <li key={`${label} ${target}`}>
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

export function CardDialog({ item, fileUrl, onClose }: Props) {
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
          <Links item={item} fileUrl={fileUrl} />
        </dd>
      </dl>
    </Dialog>
  );
}
