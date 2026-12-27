// The form Claude replies in, and the item types the rest of the app uses.
// Imports here use .ts extensions so Node can run the accuracy trial directly.
import { z } from "zod";

export const KINDS = ["story", "issue"] as const;
export const STAGES = [
  "plan",
  "design",
  "build",
  "test",
  "deploy",
  "monitor",
  "unknown",
] as const;
export const STATES = [
  "done",
  "in_progress",
  "not_started",
  "blocked",
  "other",
] as const;

const LinkSchema = z.object({ label: z.string(), target: z.string() });

export const ItemSchema = z.object({
  kind: z.enum(KINDS),
  title: z.string(),
  stage: z.enum(STAGES),
  state: z.enum(STATES),
  stateText: z.string(),
  notes: z.string(),
  links: z.array(LinkSchema),
});

export const ReplySchema = z.object({ items: z.array(ItemSchema) });

export type Item = z.infer<typeof ItemSchema>;
export type ItemLink = z.infer<typeof LinkSchema>;
export type Stage = Item["stage"];
export type State = Item["state"];
