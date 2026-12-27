import type { Item } from "../ai/items.ts";

export type Board = {
  items: Item[];
  /** Path of the status file in the repo. */
  path: string;
  /** Its page on github.com, which relative links resolve against. */
  fileUrl: string;
  /** Milliseconds since 1970, or null for the sample. */
  loadedAt: number | null;
};
