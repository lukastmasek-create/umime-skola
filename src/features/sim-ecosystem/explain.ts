import { T } from "./text";
import { balance, carryingCapacity, seasonOf, seasonTemp, type Sample, type SimParams, type SimState } from "./model";

export interface Insight {
  id: string;
  tone: "good" | "warn" | "bad" | "info";
  text: string;
}

const ORDER = { bad: 0, warn: 1, info: 2, good: 3 } as const;

/** Vzorek nejblíž do minulosti o `daysAgo` dní (nebo nejstarší, který je k dispozici). */
function before(history: Sample[], day: number, daysAgo: number): Sample | null {
  if (history.length < 2) return null;
  const target = day - daysAgo;
  let best: Sample | null = null;
  for (const s of history) {
    if (s.day <= target) best = s;
    else break;
  }
  return best ?? (day >= daysAgo ? history[0] : null);
}

const round = (n: number) => Math.round(n);

/** Vysvětlení důsledků vygenerovaná ze skutečného stavu a nedávné historie. */
export function explain(s: SimState, p: SimParams): Insight[] {
  const out: Insight[] = [];
  const Kp = carryingCapacity(p.food);
  const T0 = seasonTemp(s.day, p);
  const old = before(s.history, s.day, 60);
  const plantShare = (s.plants + s.invasive) / Kp;
  const nativeShare = s.plants / Kp;
  const herbAlive = s.herbivores > 0;
  const predAlive = s.predators > 0;

  if (s.day < 12) {
    return [{ id: "start", tone: "info", text: T.explain.start }];
  }

  // vyhynutí
  if (!herbAlive && s.extinct.herbivores !== null) {
    out.push({
      id: "extinct-herb",
      tone: "bad",
      text: predAlive ? T.explain.herbExtinct(s.extinct.herbivores) : T.explain.bothExtinct(s.extinct.herbivores),
    });
  } else if (!predAlive && s.extinct.predators !== null) {
    out.push({ id: "extinct-pred", tone: "bad", text: T.explain.predExtinct(s.extinct.predators) });
  }

  // propady a vzestupy
  if (old && herbAlive && old.herbivores > 3 && s.herbivores < 0.6 * old.herbivores) {
    let text: string = T.explain.herbCrashOther;
    if (s.diseaseLeft > 0) text = T.explain.herbCrashDisease;
    else if (plantShare < 0.3) text = T.explain.herbCrashFood(round(100 * nativeShare));
    else if (s.soilWater < 15) text = T.explain.herbCrashDrought;
    else if (predAlive && s.predators > 0.07 * s.herbivores) text = T.explain.herbCrashPred;
    out.push({ id: "herb-crash", tone: "bad", text });
  }
  if (old && predAlive && old.predators > 0.5 && s.predators < 0.55 * old.predators && s.herbivores < 0.75 * Math.max(old.herbivores, 1)) {
    out.push({ id: "pred-crash", tone: "bad", text: T.explain.predCrashPrey });
  } else if (old && predAlive && herbAlive && s.predators > 1.25 * old.predators && s.herbivores > 0.5 * old.herbivores) {
    out.push({ id: "pred-rise", tone: "info", text: T.explain.predRise });
  }

  // rostliny
  if (herbAlive && plantShare < 0.18 && s.herbivores > 8) {
    out.push({ id: "overgrazed", tone: "warn", text: T.explain.overgrazed(round(100 * plantShare)) });
  } else if (plantShare > 0.92 && s.herbivores < 12 && s.day > 40) {
    out.push({ id: "undergrazed", tone: "warn", text: T.explain.undergrazed });
  }
  const invShare = s.invasive / Math.max(1, s.plants + s.invasive);
  if (invShare > 0.2) {
    out.push({ id: "invasive", tone: invShare > 0.5 ? "bad" : "warn", text: T.explain.invasive(round(100 * invShare)) });
  }

  // počasí a požár
  if (s.droughtLeft > 0) {
    out.push({ id: "drought", tone: "bad", text: T.explain.droughtActive(round(s.soilWater)) });
  } else if (s.soilWater < 22) {
    out.push({ id: "water-low", tone: "warn", text: T.explain.waterLow(round(s.soilWater)) });
  }
  if (T0 < 0) out.push({ id: "frost", tone: "info", text: T.explain.frost });
  else if (T0 > 29) out.push({ id: "heat", tone: "warn", text: T.explain.heat });
  const fire = [...s.events].reverse().find((e) => e.kind === "fire");
  if (fire && s.day - fire.day <= 150) {
    out.push({ id: "fire", tone: "warn", text: T.explain.fireRecent(s.day - fire.day) });
  }

  const b = balance(s, p);
  if (out.every((x) => x.tone !== "bad")) {
    out.push(
      b.score >= 75
        ? { id: "stable", tone: "good", text: T.explain.stable }
        : { id: "wobbling", tone: "info", text: T.explain.wobbling },
    );
  }
  if (out.length < 3 && herbAlive && predAlive) out.push({ id: "cycle", tone: "info", text: T.explain.cycle });

  out.sort((a, c) => ORDER[a.tone] - ORDER[c.tone]);
  const season = T.seasons[seasonOf(s.day)];
  const summary = T.explain.summary(season, round(s.plants + s.invasive), round(s.herbivores), (Math.round(s.predators * 10) / 10).toString().replace(".", ","));
  return [...out.slice(0, 4), { id: "summary", tone: "info", text: summary }];
}

