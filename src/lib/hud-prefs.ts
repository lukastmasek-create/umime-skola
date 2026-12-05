// Nastavení Svatyně profilu: pořadí a skrytí podpůrných karet a kvalita vykreslování.
// Pořadí se ukládá jako seznam id, ne jako souřadnice, takže platí na každé šířce obrazovky.

export const HUD_CARDS = ["practice", "progress", "daily", "recent", "favorites"] as const;
export type HudCardId = (typeof HUD_CARDS)[number];

export type HudPrefs = { order: HudCardId[]; hidden: HudCardId[] };

export const DEFAULT_HUD_PREFS: HudPrefs = { order: [...HUD_CARDS], hidden: [] };

export function isHudCardId(v: unknown): v is HudCardId {
  return typeof v === "string" && (HUD_CARDS as readonly string[]).includes(v);
}

// Neznámá id se zahodí, duplicity zmizí a chybějící karty se přidají na konec (nová karta se tak neztratí).
export function normalizeHudPrefs(raw: unknown): HudPrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as { order?: unknown; hidden?: unknown };
  const order: HudCardId[] = [];
  if (Array.isArray(r.order)) for (const id of r.order) if (isHudCardId(id) && !order.includes(id)) order.push(id);
  for (const id of HUD_CARDS) if (!order.includes(id)) order.push(id);
  const hidden: HudCardId[] = [];
  if (Array.isArray(r.hidden)) for (const id of r.hidden) if (isHudCardId(id) && !hidden.includes(id)) hidden.push(id);
  return { order, hidden };
}

export function visibleCards(prefs: HudPrefs): HudCardId[] {
  return prefs.order.filter((id) => !prefs.hidden.includes(id));
}

// Přesun mezi viditelnými kartami: skryté karty si drží své místo v pořadí.
export function moveCard(prefs: HudPrefs, id: HudCardId, dir: -1 | 1): HudPrefs {
  const shown = visibleCards(prefs);
  const from = shown.indexOf(id);
  const to = from + dir;
  if (from < 0 || to < 0 || to >= shown.length) return prefs;
  const target = shown[to];
  const order = [...prefs.order];
  const a = order.indexOf(id);
  const b = order.indexOf(target);
  [order[a], order[b]] = [order[b], order[a]];
  return { ...prefs, order };
}

// Přetažení: karta `id` se vloží na místo karty `before` (null = na konec).
export function dropCard(prefs: HudPrefs, id: HudCardId, before: HudCardId | null): HudPrefs {
  if (id === before) return prefs;
  const order = prefs.order.filter((x) => x !== id);
  const at = before ? order.indexOf(before) : -1;
  if (at < 0) order.push(id);
  else order.splice(at, 0, id);
  return { ...prefs, order };
}

// Přetažení v seznamu viditelných karet: `id` skončí na místě karty `over` (jako arrayMove u dnd-kitu).
// Skryté karty zůstávají na svých místech v pořadí, takže se po obnovení vrátí tam, kde byly.
export function reorderVisible(prefs: HudPrefs, id: HudCardId, over: HudCardId): HudPrefs {
  const shown = visibleCards(prefs);
  const from = shown.indexOf(id);
  const to = shown.indexOf(over);
  if (from < 0 || to < 0 || from === to) return prefs;
  const next = [...shown];
  next.splice(to, 0, next.splice(from, 1)[0]);
  let k = 0;
  const order = prefs.order.map((card) => (prefs.hidden.includes(card) ? card : next[k++]));
  return { ...prefs, order };
}

export function setHidden(prefs: HudPrefs, id: HudCardId, hide: boolean): HudPrefs {
  const hidden = prefs.hidden.filter((x) => x !== id);
  if (hide) hidden.push(id);
  return { ...prefs, hidden };
}

// Viditelné karty se střídavě rozdělí vlevo a vpravo, aby se sloupce vyvažovaly samy.
export function splitZones(shown: HudCardId[]): { left: HudCardId[]; right: HudCardId[] } {
  return { left: shown.filter((_, i) => i % 2 === 0), right: shown.filter((_, i) => i % 2 === 1) };
}

export function samePrefs(a: HudPrefs, b: HudPrefs): boolean {
  return a.order.join() === b.order.join() && [...a.hidden].sort().join() === [...b.hidden].sort().join();
}

// Kvalita vykreslování je vlastnost zařízení, proto se pamatuje v prohlížeči, ne na účtu.
export const QUALITY_LEVELS = ["low", "medium", "high"] as const;
export type Quality = (typeof QUALITY_LEVELS)[number];
export const QUALITY_STORAGE_KEY = "umime:profile-quality";

export function isQuality(v: unknown): v is Quality {
  return typeof v === "string" && (QUALITY_LEVELS as readonly string[]).includes(v);
}

// Rozumný výchozí stupeň, dokud si hráč žádný nevybral: slabší zařízení začínají níž.
export function defaultQuality(hardwareConcurrency: number | undefined, deviceMemory: number | undefined, coarsePointer: boolean): Quality {
  if ((hardwareConcurrency !== undefined && hardwareConcurrency <= 4) || (deviceMemory !== undefined && deviceMemory <= 4)) return "low";
  return coarsePointer ? "medium" : "high";
}

export type QualitySettings = {
  /** Strop poměru pixelů vykreslování 3D scény a canvasů. */
  pixelRatio: number;
  /** Počet částic atmosféry (prach, jiskry). */
  particles: number;
  /** Vrstvy mlhy a světelných paprsků. */
  fogLayers: 0 | 1 | 2;
  beams: boolean;
  /** Podrobnost dekorativní geometrie podstavce (počet vrstev kamene). */
  pedestalTiers: 2 | 3 | 4;
  /** Živé pozadí z Blenderu (jinak jen statický snímek). */
  liveBackdrop: boolean;
};

export const QUALITY_SETTINGS: Record<Quality, QualitySettings> = {
  low: { pixelRatio: 1, particles: 0, fogLayers: 1, beams: false, pedestalTiers: 2, liveBackdrop: false },
  medium: { pixelRatio: 1.5, particles: 10, fogLayers: 1, beams: true, pedestalTiers: 3, liveBackdrop: true },
  high: { pixelRatio: 2, particles: 24, fogLayers: 2, beams: true, pedestalTiers: 4, liveBackdrop: true },
};
