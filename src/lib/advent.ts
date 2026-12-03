// Adventní kalendář: čistá logika bez databáze, ať se dá ověřit bez serveru.
// Okénka 1–24 se odemykají podle kalendářního dne v Praze; zmeškané okénko jde otevřít později.

export const ADVENT_DOORS = 24;
// Kalendář se na úvodní stránce ukazuje od 1. do 26. prosince.
export const ADVENT_LAST_VISIBLE_DAY = 26;
export const ADVENT_TIME_ZONE = "Europe/Prague";

// Body za okénko (index 0 = okénko 1). Velká okénka: 6, 12, 18 a štědrovečerní 24.
export const ADVENT_REWARDS: readonly number[] = [
  5, 5, 10, 5, 5, 15,
  5, 10, 5, 5, 10, 20,
  5, 5, 10, 5, 10, 25,
  5, 10, 5, 10, 5, 50,
];

export function adventReward(day: number): number {
  return Number.isInteger(day) && day >= 1 && day <= ADVENT_DOORS ? ADVENT_REWARDS[day - 1] : 0;
}

export const adventSource = (year: number, day: number) => `advent:${year}:${day}`;
export const adventSourcePrefix = (year: number) => `advent:${year}:`;

export type AdventClock = { year: number; month: number; day: number };

// Kalendářní datum v pražském čase; hranice dne tedy nezávisí na pásmu serveru ani prohlížeče.
export function adventClock(now: Date): AdventClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ADVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: pick("year"), month: pick("month"), day: pick("day") };
}

export type AdventWindow = { active: false } | { active: true; year: number; today: number };

// `today` je nejvyšší odemčené okénko (po Štědrém dnu zůstává 24).
export function adventWindow(now: Date): AdventWindow {
  const { year, month, day } = adventClock(now);
  if (!Number.isFinite(year) || month !== 12 || day < 1 || day > ADVENT_LAST_VISIBLE_DAY) return { active: false };
  return { active: true, year, today: Math.min(day, ADVENT_DOORS) };
}

// Z řádků XpEvent vybere čísla otevřených okének pro daný rok; cizí a poškozené zdroje ignoruje.
export function openedDays(sources: readonly string[], year: number): number[] {
  const prefix = adventSourcePrefix(year);
  const days = new Set<number>();
  for (const source of sources) {
    if (!source.startsWith(prefix)) continue;
    const rest = source.slice(prefix.length);
    if (!/^\d{1,2}$/.test(rest)) continue;
    const day = Number(rest);
    if (day >= 1 && day <= ADVENT_DOORS) days.add(day);
  }
  return [...days].sort((a, b) => a - b);
}

export function canOpenDoor(day: unknown, today: number): day is number {
  return typeof day === "number" && Number.isInteger(day) && day >= 1 && day <= ADVENT_DOORS && day <= today;
}
