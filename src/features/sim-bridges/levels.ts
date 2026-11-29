import type { MaterialId, SupportKind } from "./engine";

export interface Anchor {
  x: number;
  y: number;
  kind: SupportKind;
  /** Cena podpory (pilíř nebo kotva ve skále). */
  cost: number;
  /** Je v návrhu od začátku a nejde smazat. */
  preplaced: boolean;
}

export interface Vehicle {
  name: string;
  mass: number;
  /** Rozvor náprav (m). */
  wheelbase: number;
  /** Rychlost (m/s). */
  speed: number;
}

export interface Level {
  id: string;
  name: string;
  blurb: string;
  /** Vzdálenost mezi břehy (m). */
  span: number;
  /** Rozpočet; null = bez omezení (pískoviště). */
  budget: number | null;
  vehicle: Vehicle;
  materials: MaterialId[];
  anchors: Anchor[];
  maxNodes: number;
  /** Hloubka údolí pod vozovkou (m), jen pro vykreslení a pád. */
  depth: number;
  /** Doporučení (klíč do text.ts). */
  lesson: string;
  sandbox?: boolean;
}

const bank = (span: number, y = 0): Anchor[] => [
  { x: 0, y, kind: "pin", cost: 0, preplaced: true },
  { x: span, y, kind: "roller", cost: 0, preplaced: true },
];

const cliffAnchors = (span: number, ys: number[]): Anchor[] =>
  ys.flatMap((y) => [
    { x: 0, y, kind: "pin" as const, cost: 250, preplaced: false },
    { x: span, y, kind: "pin" as const, cost: 250, preplaced: false },
  ]);

export const LEVELS: Level[] = [
  {
    id: "potok",
    name: "Potok",
    blurb: "Krátká lávka pro auto. Na rozpětí 8 m stačí dřevo a pár trojúhelníků.",
    span: 8,
    budget: 4500,
    vehicle: { name: "Osobní auto", mass: 1200, wheelbase: 2.6, speed: 3 },
    materials: ["wood", "road"],
    anchors: bank(8),
    maxNodes: 24,
    depth: 8,
    lesson: "triangle",
  },
  {
    id: "rokle",
    name: "Rokle",
    blurb: "Delší rozpětí a dodávka. Zkus přidat horní pás, který se tlačí.",
    span: 12,
    budget: 7500,
    vehicle: { name: "Dodávka", mass: 3000, wheelbase: 3.2, speed: 3 },
    materials: ["wood", "steel", "road"],
    anchors: [...bank(12), ...cliffAnchors(12, [-2, -4])],
    maxNodes: 32,
    depth: 10,
    lesson: "compression",
  },
  {
    id: "reka",
    name: "Řeka",
    blurb: "Nákladní auto a hlubší řeka. Ocel je pevnější, ale dražší, počítej každý metr.",
    span: 16,
    budget: 15500,
    vehicle: { name: "Nákladní auto", mass: 7500, wheelbase: 4, speed: 3 },
    materials: ["wood", "steel", "road"],
    anchors: [...bank(16), ...cliffAnchors(16, [-2, -4])],
    maxNodes: 40,
    depth: 12,
    lesson: "tension",
  },
  {
    id: "zaliv",
    name: "Záliv",
    blurb: "Široký záliv. Lana jsou levná a nesou jen tah, využij je jako závěsy.",
    span: 22,
    budget: 22000,
    vehicle: { name: "Nákladní auto", mass: 9000, wheelbase: 4.5, speed: 3 },
    materials: ["wood", "steel", "cable", "road"],
    anchors: [...bank(22), ...cliffAnchors(22, [-2, -5, -8])],
    maxNodes: 48,
    depth: 16,
    lesson: "cable",
  },
  {
    id: "kanon",
    name: "Kaňon",
    blurb: "Hluboký kaňon a těžký kamion. Rozpětí 30 m s pilířem uprostřed za příplatek.",
    span: 30,
    budget: 42000,
    vehicle: { name: "Těžký kamion", mass: 14000, wheelbase: 5.5, speed: 3 },
    materials: ["wood", "steel", "cable", "road"],
    anchors: [
      ...bank(30),
      ...cliffAnchors(30, [-3, -6, -9]),
      { x: 15, y: -14, kind: "pin", cost: 3500, preplaced: false },
    ],
    maxNodes: 60,
    depth: 20,
    lesson: "span",
  },
  {
    id: "pisek",
    name: "Pískoviště",
    blurb: "Bez rozpočtu a bez zadání. Zkoušej, kde konstrukce praskne, a zvol si vlastní zátěž.",
    span: 24,
    budget: null,
    vehicle: { name: "Vlastní zátěž", mass: 8000, wheelbase: 4, speed: 3 },
    materials: ["wood", "steel", "cable", "road"],
    anchors: [
      ...bank(24),
      ...cliffAnchors(24, [-2, -4, -6, -8]),
      { x: 12, y: -12, kind: "pin", cost: 0, preplaced: false },
    ],
    maxNodes: 60,
    depth: 16,
    lesson: "free",
    sandbox: true,
  },
];

export function getLevel(id: string): Level {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
