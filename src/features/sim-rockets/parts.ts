// Katalog dílů rakety. Hmotnosti v kg, tah v N, Isp v sekundách.

export type PartKind = "engine" | "tank" | "decoupler" | "payload" | "nose";

export interface Part {
  id: string;
  kind: PartKind;
  name: string;
  /** Suchá hmotnost (bez paliva), kg. */
  mass: number;
  /** Palivo v nádrži, kg. */
  fuel: number;
  /** Tah ve vakuu, N. */
  thrust: number;
  ispVac: number;
  ispSl: number;
  cost: number;
  /** Průměr, m. */
  diameter: number;
  /** Délka pro kreslení, m. */
  length: number;
  /** Barva pro náhled. */
  color: string;
  note: string;
}

const P = (p: Omit<Part, "fuel" | "thrust" | "ispVac" | "ispSl"> & Partial<Pick<Part, "fuel" | "thrust" | "ispVac" | "ispSl">>): Part => ({
  fuel: 0,
  thrust: 0,
  ispVac: 0,
  ispSl: 0,
  ...p,
});

export const PARTS: Part[] = [
  P({ id: "eng-kol", kind: "engine", name: "Motor Kolibřík", mass: 350, thrust: 60_000, ispVac: 310, ispSl: 250, cost: 3000, diameter: 1.25, length: 1.6, color: "#d9d3c0", note: "Malý motor do vakua, šetří palivo." }),
  P({ id: "eng-sok", kind: "engine", name: "Motor Sokol", mass: 1400, thrust: 250_000, ispVac: 290, ispSl: 255, cost: 9000, diameter: 2.5, length: 2.2, color: "#ffb44d", note: "Univerzální motor prvního stupně." }),
  P({ id: "eng-kon", kind: "engine", name: "Motor Kondor", mass: 3600, thrust: 650_000, ispVac: 295, ispSl: 260, cost: 22000, diameter: 2.5, length: 2.8, color: "#ff7a5c", note: "Velký tah, velká hmotnost." }),
  P({ id: "tank-s", kind: "tank", name: "Nádrž S", mass: 220, fuel: 2400, cost: 800, diameter: 1.25, length: 2.4, color: "#8ea2ff", note: "Malá nádrž, 2,4 t paliva." }),
  P({ id: "tank-m", kind: "tank", name: "Nádrž M", mass: 760, fuel: 9000, cost: 2600, diameter: 2.5, length: 3.2, color: "#5ab8ff", note: "Střední nádrž, 9 t paliva." }),
  P({ id: "tank-l", kind: "tank", name: "Nádrž L", mass: 2000, fuel: 25000, cost: 6500, diameter: 2.5, length: 7, color: "#3d8bff", note: "Velká nádrž, 25 t paliva." }),
  P({ id: "dec", kind: "decoupler", name: "Oddělovač stupně", mass: 140, cost: 500, diameter: 2.5, length: 0.5, color: "#9d96bf", note: "Odhodí vše pod sebou." }),
  P({ id: "pay-probe", kind: "payload", name: "Sonda", mass: 300, cost: 6000, diameter: 1.25, length: 1.2, color: "#3ddc97", note: "Malý užitečný náklad." }),
  P({ id: "pay-sat", kind: "payload", name: "Družice", mass: 900, cost: 14000, diameter: 1.25, length: 1.8, color: "#ffd24d", note: "Družice na oběžnou dráhu." }),
  P({ id: "pay-cap", kind: "payload", name: "Kabina", mass: 2200, cost: 30000, diameter: 2.5, length: 2.4, color: "#f6f1e4", note: "Těžký náklad pro posádku." }),
  P({ id: "nose", kind: "nose", name: "Aerodynamický kryt", mass: 180, cost: 700, diameter: 2.5, length: 2.2, color: "#cfc8e4", note: "Kryt na špičce snižuje odpor vzduchu." }),
];

// Bez prototypu, aby id jako „__proto__“ nebo „toString“ nic nenašlo.
export const PART_BY_ID: Record<string, Part> = Object.assign(Object.create(null), Object.fromEntries(PARTS.map((p) => [p.id, p])));

export const KIND_ORDER: PartKind[] = ["engine", "tank", "decoupler", "payload", "nose"];
