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
export function pickGameQuestions(
  rows: readonly GameRow[],
  difficulty: number,
  size: number,
  freshIds?: ReadonlySet<string>,
): GameRow[] {
  if (rows.length === 0) return [];
  // vrstvy: vlastní obtížnost první, pak od nejbližší; uvnitř vrstvy se míchá,
  // mezi vrstvami ne – jinak by se bližší obtížnost nevyužila dřív
  const tiers: GameRow[][] = [shuffle(rows.filter((q) => q.difficulty === difficulty))];
  for (let d = 1; d < 5; d++) {
    tiers.push(shuffle(rows.filter((q) => Math.abs(q.difficulty - difficulty) === d)));
  }

  // `size` je strop, ale pod MIN_FOR_GAME nejdeme – jinak by kolo bylo krátké
  const want = Math.max(size, MIN_FOR_GAME);
  const seen = new Set<string>();
  const picked: GameRow[] = [];
  const take = (pool: GameRow[]) => {
    for (const q of pool) {
      if (picked.length >= want) return;
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      picked.push(q);
    }
  };

  if (!freshIds || freshIds.size === 0) {
    for (const tier of tiers) take(tier);
    return picked;
  }

  const isFresh = (q: GameRow) => freshIds.has(q.id);

  // 1) Vlastní obtížnost hraje prim: nejdřív neviděné, pak (když došly) viděné.
  //    Žák tak hraje na zvolené obtížnosti, dokud je z čeho brát.
  take(shuffle(tiers[0].filter(isFresh)));
  // 2) Když je banka vlastní obtížnosti vyčerpaná, doplní se neviděnými
  //    ze sousedních obtížností – kolo se tím neopakuje.
  for (const tier of tiers.slice(1)) {
    if (picked.length >= want) break;
    take(shuffle(tier.filter(isFresh)));
  }
  // 3) Teprve nakonec se vrací k viděným otázkám (od nejbližší obtížnosti).
  for (const tier of tiers) {
    if (picked.length >= want) break;
    take(shuffle(tier));
  }
  return picked;
}
