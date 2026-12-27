import {
  Activity,
  ArrowUpFromLine,
  Calendar,
  Check,
  Code,
  FlaskConical,
  PenTool,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { ColumnId } from "../board/columns.ts";

export const COLUMN_ICONS: Record<ColumnId, LucideIcon> = {
  plan: Calendar,
  design: PenTool,
  build: Code,
  test: FlaskConical,
  deploy: ArrowUpFromLine,
  monitor: Activity,
  completed: Check,
};

export function stageColor(column: ColumnId): CSSProperties {
  return { "--stage": `var(--stage-${column})` } as CSSProperties;
}
