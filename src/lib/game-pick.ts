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
  const rest = [...rows]
    .filter((q) => q.difficulty !== difficulty)
    .sort((a, b) => Math.abs(a.difficulty - difficulty) - Math.abs(b.difficulty - difficulty));

  const picked: GameRow[] = [];
  const seen = new Set<string>();
  // `size` je strop, ale pod MIN_FOR_GAME nejdeme – jinak by kolo bylo krátké
  const want = Math.max(size, MIN_FOR_GAME);
  for (const q of [...shuffle(own), ...shuffle(rest)]) {
    if (picked.length >= want) break;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    picked.push(q);
  }
  return picked;
}
