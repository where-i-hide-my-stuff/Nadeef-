import type { z } from "zod";

/** Read versioned localStorage JSON and validate it. Corrupt or unexpected data is discarded. */
export function readJson<S extends z.ZodType>(key: string, schema: S, fallback: z.infer<S>): z.infer<S> {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    localStorage.removeItem(key);
  } catch { /* storage unavailable or not JSON */ }
  return fallback;
}

export function writeJson(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}
