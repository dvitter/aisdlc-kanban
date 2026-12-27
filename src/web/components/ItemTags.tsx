import {
  Check,
  Circle,
  CircleDashed,
  Clock,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { Item, State } from "../ai/items.ts";
import { stateLabel } from "../board/columns.ts";

const STATE_ICONS: Record<State, LucideIcon> = {
  done: Check,
  in_progress: Clock,
  not_started: Circle,
  blocked: TriangleAlert,
  other: CircleDashed,
};

export function StateTag({ item }: { item: Item }) {
  const Icon = STATE_ICONS[item.state];
  return (
    <span className={`tag state-${item.state}`}>
      <Icon aria-hidden="true" />
      {stateLabel(item)}
    </span>
  );
}

export function IssueTag() {
  return (
    <span className="tag issue-tag">
      <TriangleAlert aria-hidden="true" />
      Issue
    </span>
  );
}
