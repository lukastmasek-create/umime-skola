// Adventní kalendář: čistá logika bez databáze, ať se dá ověřit bez serveru.
// Okénko se zpřístupní o pražské půlnoci daného dne a zůstane dostupné k procvičování.

export const ADVENT_DOORS = 24;
// Kalendář se na úvodní stránce ukazuje od 1. do 26. prosince.
export const ADVENT_LAST_VISIBLE_DAY = 26;
export const ADVENT_TIME_ZONE = "Europe/Prague";

// Odměna za okénko: body a případně věci z katalogu obchodu (ids z SHOP_ITEMS, ověřuje advent.test.ts).
// Věc se připíše jako odemčení; kdo ji už má, dostane místo ní ADVENT_DUPLICATE_RATE její ceny v bodech.
export type AdventPrize = { points: number; items?: readonly string[] };

export const ADVENT_DUPLICATE_RATE = 0.25;

export const ADVENT_PRIZES: readonly AdventPrize[] = [
  { points: 10 },
  { points: 10 },
  { points: 15 },
  { points: 10 },
  { points: 15 },
  { points: 20, items: ["frame-candy"] }, // 6. prosince, Mikuláš
  { points: 10 },
  { points: 15 },
  { points: 10, items: ["title-dreamer"] },
  { points: 20 },
  { points: 10 },
  { points: 15, items: ["banner-snow"] },
  { points: 15 },
  { points: 10, items: ["title-fairy-friend"] },
  { points: 25 },
  { points: 10, items: ["avatar-winter"] },
  { points: 15 },
  { points: 15, items: ["frame-ice"] },
  { points: 20 },
  { points: 15, items: ["banner-aurora"] },
  { points: 25, items: ["title-firefly"] }, // 21. prosince, slunovrat
  { points: 15, items: ["avatar-fairy"] },
  { points: 40 },
  { points: 100, items: ["banner-christmas", "avatar-skritek"] }, // Štědrý den
];

export function adventPrize(day: number): AdventPrize | null {
  return Number.isInteger(day) && day >= 1 && day <= ADVENT_DOORS ? ADVENT_PRIZES[day - 1] : null;
}

export const adventReward = (day: number): number => adventPrize(day)?.points ?? 0;

export const duplicateBonus = (price: number): number => Math.max(1, Math.round(price * ADVENT_DUPLICATE_RATE));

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

// `today` je skutečné datum i 25.–26. prosince, kdy už lze jen procvičovat.
export function adventWindow(now: Date): AdventWindow {
  const { year, month, day } = adventClock(now);
  if (!Number.isFinite(year) || month !== 12 || day < 1 || day > ADVENT_LAST_VISIBLE_DAY) return { active: false };
  return { active: true, year, today: day };
}

const adventTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: ADVENT_TIME_ZONE,
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

// Během adventu se v Praze čas nemění, takže stačí zbývající čas do konce dne.
export function adventMsToMidnight(now: Date): number {
  const [hour, minute, second] = adventTime.format(now).split(":").map(Number);
  return ((24 - hour) * 3600 - minute * 60 - second) * 1000 - now.getUTCMilliseconds();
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
  return typeof day === "number" && Number.isInteger(day) && day >= 1 && day <= ADVENT_DOORS
    && Number.isInteger(today) && day <= today && today <= ADVENT_LAST_VISIBLE_DAY;
}

// Na rozdíl od procvičování se odměna nedá vyzvednout zpětně.
export function canClaimDoor(day: unknown, today: number): day is number {
  return canOpenDoor(day, today) && day === today;
}
