// What the app remembers. Every change re-reads first, so that another tab's
// recent URLs and boards are not dropped.
import { z } from "zod";
import { ItemSchema } from "../ai/items.ts";
import type { Board } from "../board/types.ts";
import { sameRepo } from "../github/url.ts";
import type { Store } from "./store.ts";

export const RECENT_LIMIT = 10;

export const KEYS = {
  recent: "kanban.recent",
  selected: "kanban.selected",
  boards: "kanban.boards",
  apiKey: "kanban.key",
  theme: "kanban.theme",
} as const;

export type Theme = "dark" | "light";

const BoardSchema = z.object({
  items: z.array(ItemSchema),
  path: z.string(),
  fileUrl: z.string(),
  loadedAt: z.number(),
});

const BoardsSchema = z.record(z.string(), BoardSchema);

export type AppStorage = ReturnType<typeof createAppStorage>;

export function createAppStorage(store: Store) {
  const recent = () => store.read(KEYS.recent, z.array(z.string())) ?? [];
  const boards = () => store.read(KEYS.boards, BoardsSchema) ?? {};
  const boardKey = (url: string) => url.toLowerCase();

  return {
    isRemembering: store.isRemembering,
    recent,

    /** Moves a URL to the front of the list and drops boards that leave it. */
    addRecent(url: string) {
      const list = [
        url,
        ...recent().filter((old) => !sameRepo(old, url)),
      ].slice(0, RECENT_LIMIT);
      store.write(KEYS.recent, list);
      const kept = new Set(list.map(boardKey));
      store.write(
        KEYS.boards,
        Object.fromEntries(
          Object.entries(boards()).filter(([key]) => kept.has(key)),
        ),
      );
    },

    selected: () => store.read(KEYS.selected, z.string()),
    select: (url: string) => store.write(KEYS.selected, url),

    board: (url: string): Board | undefined => boards()[boardKey(url)],

    saveBoard(url: string, board: Board) {
      // Only boards for listed URLs are kept.
      if (!recent().some((old) => sameRepo(old, url))) return;
      store.write(KEYS.boards, { ...boards(), [boardKey(url)]: board });
    },

    apiKey: () => store.read(KEYS.apiKey, z.string().min(1)),
    saveApiKey: (key: string) => store.write(KEYS.apiKey, key),
    removeApiKey: () => store.remove(KEYS.apiKey),

    theme: (): Theme =>
      store.read(KEYS.theme, z.enum(["dark", "light"])) ?? "dark",
    saveTheme: (theme: Theme) => store.write(KEYS.theme, theme),
  };
}
