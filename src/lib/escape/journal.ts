import { ROOM_PUZZLES } from "./mechanisms";
import type { Hotspot, Room } from "./types";

export type Visit = "blocked" | "entered" | "done";
export type Journal = {
  visits: Record<string, Visit>;
  current: string | null;
  pinned: string | null;
  digits: Record<string, string>;
};

export function freshJournal(): Journal {
  return { visits: {}, current: null, pinned: null, digits: {} };
}

// Zapisuje se až výsledek skutečné interakce, nikdy předpokládaná cesta.
// Když se původní zámek otevře, nepřipínej místo staré zprávy nový obsah sám.
export function recordVisit(book: Journal, id: string, result: Visit): Journal {
  return {
    ...book, current: id,
    visits: { ...book.visits, [id]: result },
    pinned: book.pinned === id && result !== book.visits[id] ? null : book.pinned,
  };
}

// Do deníku se nepředávají odpovědi, kombinace, pořadí ani plné definice hádanek.
export function journalPlaces(room: Room, book: Journal) {
  function describe(h: Hotspot) {
    const visit = book.visits[h.id];
    const base = { id: h.id, label: h.label, visit };
    if (!visit) return { ...base, text: "", method: null };
    if (h.kind === "examine") return { ...base, text: h.message, method: null };
    if (visit === "blocked") return { ...base, text: h.lockedMessage, method: null };
    if (h.kind === "use") return { ...base, text: h.message, method: null };
    const puzzle = room.puzzles.find((p) => p.id === h.puzzleId);
    const profile = ROOM_PUZZLES[room.id];
    const method = profile?.device === h.puzzleId ? profile.mechanism.kind : puzzle?.type ?? null;
    return { ...base, text: visit === "done" ? puzzle?.rewardMessage ?? "" : "", method };
  }
  // Rozložení scény shora dolů místo interního pořadí řešení.
  return [...room.hotspots].sort((a, b) => a.y - b.y || a.x - b.x).map(describe);
}

export type JournalPlace = ReturnType<typeof journalPlaces>[number];

export function foundNotes(room: Room, inventory: readonly string[]) {
  // Pořadí papírků v definici je stálé i při jiném pořadí nalezení.
  return room.items.flatMap((item) => inventory.includes(item.id) && item.note
    ? [{ id: item.id, name: item.name, note: item.note }] : []);
}

export type FoundNote = ReturnType<typeof foundNotes>[number];

export function writeDigit(book: Journal, notes: readonly FoundNote[], id: string, value: string): Journal {
  if (!notes.some((item) => item.id === id) || !/^[0-9]?$/.test(value)) return book;
  return { ...book, digits: { ...book.digits, [id]: value } };
}

// Tip hráče je pouze poznámka. Nedoplňuje zámek a nikdy se nevyhodnocuje.
export function referenceNotes(notes: readonly FoundNote[], book: Journal, caption: string) {
  return notes.map((item) => book.digits[item.id]
    ? { ...item, note: `${item.note} · ${caption}: ${book.digits[item.id]}` } : item);
}

export function pinnedEvidence(book: Journal, places: readonly JournalPlace[], notes: readonly FoundNote[]) {
  const spot = places.find((p) => p.id === book.pinned && p.visit && p.text);
  if (spot) return { label: spot.label, text: spot.text };
  const paper = notes.find((item) => item.id === book.pinned);
  return paper ? { label: paper.name, text: paper.note } : undefined;
}
