// Výběr otázek pro hru: přednostně zvolená obtížnost, při nedostatku
// se doplní nejbližšími obtížnostmi. Bez toho vznikala kola o třech otázkách
// u kurzů, které mají na úrovni jen jednu otázku.

export type GameRow = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: number;
};

// Kolik otázek nejméně chceme, aby se hra dala dohrát (akční hra má až 12 kol).
export const MIN_FOR_GAME = 12;

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Vybere otázky pro hru.
 * - `own` (zvolená obtížnost) má vždy přednost,
 * - zbytek se doplňuje od nejbližší obtížnosti,
 * - výsledek se ořízne na `size`.
 */
export function pickGameQuestions(rows: readonly GameRow[], difficulty: number, size: number): GameRow[] {
  if (rows.length === 0) return [];
  const own = rows.filter((q) => q.difficulty === difficulty);
  // zbytek po vrstvách od nejbližší obtížnosti; uvnitř vrstvy se míchá,
  // mezi vrstvami ne – jinak by se bližší obtížnost nevyužila dřív
  const rest: GameRow[] = [];
  for (let d = 1; d < 5; d++) {
    rest.push(...shuffle(rows.filter((q) => Math.abs(q.difficulty - difficulty) === d)));
  }

  const picked: GameRow[] = [];
  const seen = new Set<string>();
  // `size` je strop, ale pod MIN_FOR_GAME nejdeme – jinak by kolo bylo krátké
  const want = Math.max(size, MIN_FOR_GAME);
  for (const q of [...shuffle(own), ...rest]) {
    if (picked.length >= want) break;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    picked.push(q);
  }
  return picked;
}
