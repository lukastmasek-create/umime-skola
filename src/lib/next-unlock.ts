import { AVATARS } from "@/lib/avatars";
import { TITLES } from "@/lib/titles";
import type { Locale } from "@/i18n/config";

export type NextUnlock = { kind: "avatar" | "title"; id: string; level: number; names: Record<Locale, string> };

type Gated = { id: string; unlock: { level: number } | { event: string }; names: Record<Locale, string> };

// Nejbližší odměna vázaná na úroveň (avatar nebo titul) nad aktuální úrovní. Věci z obchodu, úniků
// nebo craftování úrovní nejsou vázané, takže se nepočítají. Když už nic takového není, vrací null.
// Při shodě úrovně vyhrává avatar (pořadí v seznamu je stabilní).
export function nextLevelUnlock(level: number, avatars: readonly Gated[] = AVATARS, titles: readonly Gated[] = TITLES): NextUnlock | null {
  let best: NextUnlock | null = null;
  const scan = (kind: "avatar" | "title", list: readonly Gated[]) => {
    for (const d of list) {
      if (!("level" in d.unlock) || d.unlock.level <= level) continue;
      if (!best || d.unlock.level < best.level) best = { kind, id: d.id, level: d.unlock.level, names: d.names };
    }
  };
  scan("avatar", avatars);
  scan("title", titles);
  return best;
}
