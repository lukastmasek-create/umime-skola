// Rotace otázek ve hrách: aby se při dalším kole neopakovaly tytéž otázky,
// dokud se nevyčerpá celá banka kurzu. Stav se ukládá k uživateli.
//
// Jak to funguje:
// - každé kolo si zapamatujeme ID otázek, které se v něm objevily,
// - při sestavování dalšího kola dostanou přednost otázky, které ještě nepadly,
// - když se banka vyčerpá, začne se znovu od začátku (a nejstarší kola se zahodí).
//
// Host (bez přihlášení) posílá svá ID v prohlížeči – tam stav řeší klient,
// tahle logika se používá pro přihlášené.

export type SeenRounds = string[][];

/** Pevný seznam klíčů stavu, aby šlo snadno zjistit, které otázky už padly. */
export const GAME_ROTATION = "rotace";

/** Kolik posledních kol si pamatujeme, aby stav ne rostl donekonečna. */
export const MAX_ROUNDS = 6;

/** Zapamatuje si odehrané kolo a starší kola zahodí. */
export function rememberRound(rounds: SeenRounds, ids: readonly string[]): SeenRounds {
  const clean = [...new Set(ids.map((id) => String(id).trim()).filter(Boolean))];
  const next = clean.length ? [...rounds, clean] : rounds;
  return next.slice(-MAX_ROUNDS);
}

/** Kolik otázek se už objevilo (pro zobrazení „prošel jsi 12 z 30“). */
export function seenCount(rounds: SeenRounds): number {
  return new Set(rounds.flat()).size;
}

/**
 * Seřadí otázky pro další kolo: nejdřív ty, které ještě nepadly, pak ty
 * nejdéle neviděné. Pořadí uvnitř skupin se nemění, aby šla doplnit
 * náhodnost až v klientovi.
 */
export function rotationOrder<T extends { id: string }>(rows: readonly T[], rounds: SeenRounds): T[] {
  // kdy naposledy se otázka objevila (vyšší = novější); 0 = nikdy
  const lastSeen = new Map<string, number>();
  rounds.forEach((round, index) => {
    for (const id of round) lastSeen.set(id, index + 1);
  });
  const fresh: T[] = [];
  const rest: { row: T; seen: number }[] = [];
  for (const row of rows) {
    const seen = lastSeen.get(row.id);
    if (!seen) fresh.push(row);
    else rest.push({ row, seen });
  }
  rest.sort((a, b) => a.seen - b.seen);
  return [...fresh, ...rest.map((x) => x.row)];
}
