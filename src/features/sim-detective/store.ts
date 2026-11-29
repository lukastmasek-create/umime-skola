import type { Grade, LinkKind } from "./logic";

const KEY = "umime-sim-detective-v1";

export interface SavedLink {
  a: string;
  b: string;
  kind: LinkKind;
}

export interface Progress {
  evidence: string[];
  statements: string[];
  inspected: string[];
  placements: Record<string, string>;
  links: SavedLink[];
  best: { grade: Grade; stars: number } | null;
}

export interface Store {
  v: 1;
  mysteries: Record<string, Progress>;
}

export const emptyProgress = (): Progress => ({ evidence: [], statements: [], inspected: [], placements: {}, links: [], best: null });
const EMPTY: Store = { v: 1, mysteries: {} };

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function parse(raw: string | null): Store {
  if (!raw) return EMPTY;
  try {
    const j = JSON.parse(raw) as { v?: number; mysteries?: Record<string, Partial<Progress>> };
    if (j?.v !== 1 || typeof j.mysteries !== "object" || !j.mysteries) return EMPTY;
    const out: Store = { v: 1, mysteries: {} };
    for (const [id, p] of Object.entries(j.mysteries)) {
      const placements: Record<string, string> = {};
      for (const [k, v] of Object.entries(p?.placements ?? {})) if (typeof v === "string") placements[k] = v;
      const links = (Array.isArray(p?.links) ? p.links : []).filter(
        (l): l is SavedLink => !!l && typeof l.a === "string" && typeof l.b === "string" && (l.kind === "contradicts" || l.kind === "supports"),
      );
      const best = p?.best && ["A", "B", "C", "D"].includes(p.best.grade) ? { grade: p.best.grade, stars: Number(p.best.stars) || 0 } : null;
      out.mysteries[id] = { evidence: strings(p?.evidence), statements: strings(p?.statements), inspected: strings(p?.inspected), placements, links, best };
    }
    return out;
  } catch {
    return EMPTY;
  }
}

// Mezipaměť drží stejnou referenci, dokud se uložený text nezmění (nutné pro useSyncExternalStore).
let cacheRaw: string | null | undefined;
let cacheVal: Store = EMPTY;
let memory: Store | null = null;
let storageFailed = false;
const listeners = new Set<() => void>();

export function getSnapshot(): Store {
  if (memory) return memory;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    storageFailed = true;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheVal = parse(raw);
  }
  return cacheVal;
}

export const getServerSnapshot = (): Store => EMPTY;
export const isStorageFailed = () => storageFailed;

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function save(next: Store): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    memory = null;
  } catch {
    storageFailed = true;
    memory = next;
  }
  listeners.forEach((l) => l());
}

export function updateProgress(id: string, fn: (p: Progress) => Progress): void {
  const cur = getSnapshot();
  const prev = cur.mysteries[id] ?? emptyProgress();
  save({ v: 1, mysteries: { ...cur.mysteries, [id]: fn(prev) } });
}

export function resetProgress(id: string): void {
  const cur = getSnapshot();
  const rest = { ...cur.mysteries };
  delete rest[id];
  save({ v: 1, mysteries: rest });
}
