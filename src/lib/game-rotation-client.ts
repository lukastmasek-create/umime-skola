import { MAX_ROUNDS, type SeenRounds } from "@/lib/game-rotation";

// Rotace otázek pro hosta (bez přihlášení): stav se drží v prohlížeči.
// Přihlášený žák má totéž v databázi (src/lib/game-progress.ts), aby o otáčky
// nepřišel při přechodu na jiné zařízení.

const STORAGE_PREFIX = "hra:otacky:";

function storageKey(courseSlug: string, level: number): string {
  return `${STORAGE_PREFIX}${courseSlug}:${level}`;
}

function read(key: string): SeenRounds {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .slice(-MAX_ROUNDS)
      .map((round) => (Array.isArray(round) ? round.filter((id): id is string => typeof id === "string") : []))
      .filter((round) => round.length > 0);
  } catch {
    return [];
  }
}

function write(key: string, rounds: SeenRounds): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(rounds.slice(-MAX_ROUNDS)));
  } catch {
    // prohlížeč může mít úložiště zakázané – hra pak funguje jako dřív
  }
}

/** Které otázky už host v tomhle kurzu a obtížnosti viděl. */
export function loadSeenRounds(courseSlug: string, level: number): SeenRounds {
  if (typeof window === "undefined") return [];
  return read(storageKey(courseSlug, level));
}

/** Zapamatuje odehrané kolo a uloží ho do prohlížeče. */
export function rememberSeenRound(courseSlug: string, level: number, ids: readonly string[]): void {
  if (typeof window === "undefined") return;
  const key = storageKey(courseSlug, level);
  const clean = [...new Set(ids.map((id) => String(id).trim()).filter(Boolean))];
  if (clean.length === 0) return;
  write(key, [...read(key), clean].slice(-MAX_ROUNDS));
}
