// Versioned, checked values in local storage. When storage is blocked or full,
// values are kept in memory so the app still works for the visit.
import { z } from "zod";

const VERSION = 1;
const PROBE_KEY = "kanban.probe";

export type Store = ReturnType<typeof createStore>;

export function createStore(
  storage: () => Storage = () => window.localStorage,
) {
  const unsaved = new Map<string, string | null>();
  let working = true;

  try {
    storage().setItem(PROBE_KEY, "1");
    storage().removeItem(PROBE_KEY);
  } catch {
    working = false;
  }

  function readText(key: string): string | null {
    const kept = unsaved.get(key);
    if (kept !== undefined) return kept;
    try {
      return storage().getItem(key);
    } catch {
      working = false;
      return null;
    }
  }

  function writeText(key: string, text: string | null) {
    try {
      if (text === null) storage().removeItem(key);
      else storage().setItem(key, text);
      unsaved.delete(key);
    } catch {
      working = false;
      unsaved.set(key, text);
    }
  }

  return {
    /** False once anything could not be saved. */
    isRemembering: () => working,

    /** The saved value, or undefined if it is missing, corrupt or old. */
    read<T>(key: string, schema: z.ZodType<T>): T | undefined {
      const text = readText(key);
      if (text === null) return undefined;
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        return undefined;
      }
      const saved = z
        .object({ v: z.literal(VERSION), data: z.unknown() })
        .safeParse(json);
      if (!saved.success) return undefined;
      const data = schema.safeParse(saved.data.data);
      return data.success ? data.data : undefined;
    },

    write(key: string, data: unknown) {
      writeText(key, JSON.stringify({ v: VERSION, data }));
    },

    remove(key: string) {
      writeText(key, null);
    },
  };
}
