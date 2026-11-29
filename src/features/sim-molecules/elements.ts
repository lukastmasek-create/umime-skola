// Data prvků pro zjednodušený model molekul. Hodnoty: Paulingova elektronegativita, relativní atomová hmotnost,
// kovalentní poloměr (pm), typické vazebnosti (počty kovalentních vazeb, které atom v jednoduchých molekulách tvoří).

export type ElementCategory = "nekov" | "polokov" | "kov" | "prechodny" | "vzacny";

export type Element = {
  z: number;
  symbol: string;
  name: string; // česky
  mass: number;
  /** Elektronegativita podle Paulinga; null = nedefinována (vzácné plyny helium, neon, argon). */
  en: number | null;
  /** Počet valenčních elektronů; null u přechodných kovů (VSEPR se u nich nepoužívá). */
  ve: number | null;
  /** Povolené součty řádů vazeb (typické vazebnosti); 0 = netvoří vazby. První je nejběžnější. */
  valences: number[];
  category: ElementCategory;
  /** Kovalentní poloměr v pm. */
  radius: number;
  /** Barva ve stylu CPK. */
  color: string;
  period: number;
  group: number;
};

type Row = [z: number, symbol: string, name: string, mass: number, en: number | null, period: number, group: number, valences: number[], category: ElementCategory, radius: number, color: string];

const ROWS: Row[] = [
  [1, "H", "vodík", 1.008, 2.2, 1, 1, [1], "nekov", 31, "#f4f4f4"],
  [2, "He", "helium", 4.0026, null, 1, 18, [0], "vzacny", 28, "#d9ffff"],
  [3, "Li", "lithium", 6.94, 0.98, 2, 1, [1], "kov", 128, "#cc80ff"],
  [4, "Be", "beryllium", 9.0122, 1.57, 2, 2, [2], "kov", 96, "#c2ff00"],
  [5, "B", "bor", 10.81, 2.04, 2, 13, [3], "polokov", 84, "#ffb5b5"],
  [6, "C", "uhlík", 12.011, 2.55, 2, 14, [4], "nekov", 76, "#6b6b6b"],
  [7, "N", "dusík", 14.007, 3.04, 2, 15, [3], "nekov", 71, "#3050f8"],
  [8, "O", "kyslík", 15.999, 3.44, 2, 16, [2], "nekov", 66, "#ff0d0d"],
  [9, "F", "fluor", 18.998, 3.98, 2, 17, [1], "nekov", 57, "#90e050"],
  [10, "Ne", "neon", 20.18, null, 2, 18, [0], "vzacny", 58, "#b3e3f5"],
  [11, "Na", "sodík", 22.99, 0.93, 3, 1, [1], "kov", 166, "#ab5cf2"],
  [12, "Mg", "hořčík", 24.305, 1.31, 3, 2, [2], "kov", 141, "#8aff00"],
  [13, "Al", "hliník", 26.982, 1.61, 3, 13, [3], "kov", 121, "#bfa6a6"],
  [14, "Si", "křemík", 28.085, 1.9, 3, 14, [4], "polokov", 111, "#f0c8a0"],
  [15, "P", "fosfor", 30.974, 2.19, 3, 15, [3, 5], "nekov", 107, "#ff8000"],
  [16, "S", "síra", 32.06, 2.58, 3, 16, [2, 4, 6], "nekov", 105, "#ffff30"],
  [17, "Cl", "chlor", 35.45, 3.16, 3, 17, [1, 3, 5, 7], "nekov", 102, "#1ff01f"],
  [18, "Ar", "argon", 39.948, null, 3, 18, [0], "vzacny", 106, "#80d1e3"],
  [19, "K", "draslík", 39.098, 0.82, 4, 1, [1], "kov", 203, "#8f40d4"],
  [20, "Ca", "vápník", 40.078, 1.0, 4, 2, [2], "kov", 176, "#3dff00"],
  [21, "Sc", "skandium", 44.956, 1.36, 4, 3, [3], "prechodny", 170, "#e6e6e6"],
  [22, "Ti", "titan", 47.867, 1.54, 4, 4, [4, 3, 2], "prechodny", 160, "#bfc2c7"],
  [23, "V", "vanad", 50.942, 1.63, 4, 5, [5, 4, 3, 2], "prechodny", 153, "#a6a6ab"],
  [24, "Cr", "chrom", 51.996, 1.66, 4, 6, [3, 2, 6], "prechodny", 139, "#8a99c7"],
  [25, "Mn", "mangan", 54.938, 1.55, 4, 7, [2, 4, 7], "prechodny", 139, "#9c7ac7"],
  [26, "Fe", "železo", 55.845, 1.83, 4, 8, [2, 3], "prechodny", 132, "#e06633"],
  [27, "Co", "kobalt", 58.933, 1.88, 4, 9, [2, 3], "prechodny", 126, "#f090a0"],
  [28, "Ni", "nikl", 58.693, 1.91, 4, 10, [2], "prechodny", 124, "#50d050"],
  [29, "Cu", "měď", 63.546, 1.9, 4, 11, [2, 1], "prechodny", 132, "#c88033"],
  [30, "Zn", "zinek", 65.38, 1.65, 4, 12, [2], "prechodny", 122, "#7d80b0"],
  [31, "Ga", "gallium", 69.723, 1.81, 4, 13, [3], "kov", 122, "#c28f8f"],
  [32, "Ge", "germanium", 72.63, 2.01, 4, 14, [4, 2], "polokov", 120, "#668f8f"],
  [33, "As", "arsen", 74.922, 2.18, 4, 15, [3, 5], "polokov", 119, "#bd80e3"],
  [34, "Se", "selen", 78.971, 2.55, 4, 16, [2, 4, 6], "nekov", 120, "#ffa100"],
  [35, "Br", "brom", 79.904, 2.96, 4, 17, [1, 3, 5, 7], "nekov", 120, "#a62929"],
  [36, "Kr", "krypton", 83.798, 3.0, 4, 18, [0, 2], "vzacny", 116, "#5cb8d1"],
  [37, "Rb", "rubidium", 85.468, 0.82, 5, 1, [1], "kov", 220, "#702eb0"],
  [38, "Sr", "stroncium", 87.62, 0.95, 5, 2, [2], "kov", 195, "#00ff00"],
  [47, "Ag", "stříbro", 107.87, 1.93, 5, 11, [1], "prechodny", 145, "#c0c0c0"],
  [50, "Sn", "cín", 118.71, 1.96, 5, 14, [4, 2], "kov", 139, "#668080"],
  [53, "I", "jod", 126.9, 2.66, 5, 17, [1, 3, 5, 7], "nekov", 139, "#940094"],
  [56, "Ba", "baryum", 137.33, 0.89, 6, 2, [2], "kov", 215, "#00c900"],
  [79, "Au", "zlato", 196.97, 2.54, 6, 11, [1, 3], "prechodny", 136, "#ffd123"],
  [80, "Hg", "rtuť", 200.59, 2.0, 6, 12, [2, 1], "prechodny", 132, "#b8b8d0"],
  [82, "Pb", "olovo", 207.2, 2.33, 6, 14, [2, 4], "kov", 146, "#575961"],
];

function valenceElectrons(symbol: string, group: number): number | null {
  if (symbol === "He") return 2;
  if (group <= 2) return group;
  if (group >= 13) return group - 10;
  if (group === 12) return 2; // Zn, Hg: dva s elektrony
  return null;
}

export const ELEMENTS: Element[] = ROWS.map(([z, symbol, name, mass, en, period, group, valences, category, radius, color]) => ({
  z,
  symbol,
  name,
  mass,
  en,
  period,
  group,
  valences,
  category,
  radius,
  color,
  ve: valenceElectrons(symbol, group),
}));

const BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.symbol, e] as const));

export function getElement(symbol: string): Element {
  const el = BY_SYMBOL.get(symbol);
  if (!el) throw new Error(`Neznámý prvek: ${symbol}`);
  return el;
}

export function maxValence(el: Element): number {
  return Math.max(...el.valences);
}
