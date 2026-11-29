/** Typy a statické údaje o součástkách. Čisté, bez Reactu. */
export type PartKind =
  | "battery"
  | "resistor"
  | "switch"
  | "led"
  | "bulb"
  | "capacitor"
  | "ammeter"
  | "voltmeter"
  | "input"
  | "and"
  | "or"
  | "not"
  | "nand"
  | "xor";

export type Rot = 0 | 1 | 2 | 3;
export type Mode = "analog" | "digital";

export interface Part {
  id: string;
  kind: PartKind;
  x: number;
  y: number;
  rot: Rot;
  /** Baterie V, rezistor/žárovka ohm, kondenzátor F, spínač 1 = sepnuto, vstup 0/1. */
  value: number;
}

export interface TermRef {
  part: string;
  t: number;
}

export interface Wire {
  id: string;
  a: TermRef;
  b: TermRef;
}

export interface Circuit {
  parts: Part[];
  wires: Wire[];
}

export interface TermDef {
  name: string;
  dx: number;
  dy: number;
}

export interface PartInfo {
  terminals: TermDef[];
  modes: Mode[];
  defaultValue: number;
  /** Hodnotu lze měnit číslem. */
  editable: boolean;
  unit: string;
  min: number;
  max: number;
  /** Logická hradla: indexy vstupů a výstupu. */
  logic?: { inputs: number[]; output: number };
}

export const COLS = 32;
export const ROWS = 20;

const two = (a: string, b: string): TermDef[] => [
  { name: a, dx: 0, dy: 0 },
  { name: b, dx: 2, dy: 0 },
];

const gate2: TermDef[] = [
  { name: "A", dx: 0, dy: 0 },
  { name: "B", dx: 0, dy: 2 },
  { name: "Q", dx: 3, dy: 1 },
];

export const PART_INFO: Record<PartKind, PartInfo> = {
  battery: { terminals: two("+", "−"), modes: ["analog"], defaultValue: 9, editable: true, unit: "V", min: 0.1, max: 48 },
  resistor: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 470, editable: true, unit: "Ω", min: 0.1, max: 10_000_000 },
  switch: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 1, editable: false, unit: "", min: 0, max: 1 },
  led: { terminals: two("A", "K"), modes: ["analog", "digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0 },
  bulb: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 12, editable: true, unit: "Ω", min: 1, max: 10_000 },
  capacitor: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 0.0001, editable: true, unit: "F", min: 1e-9, max: 1 },
  ammeter: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0 },
  voltmeter: { terminals: two("A", "B"), modes: ["analog"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0 },
  input: { terminals: [{ name: "Q", dx: 2, dy: 0 }], modes: ["digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 1 },
  and: { terminals: gate2, modes: ["digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0, logic: { inputs: [0, 1], output: 2 } },
  or: { terminals: gate2, modes: ["digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0, logic: { inputs: [0, 1], output: 2 } },
  nand: { terminals: gate2, modes: ["digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0, logic: { inputs: [0, 1], output: 2 } },
  xor: { terminals: gate2, modes: ["digital"], defaultValue: 0, editable: false, unit: "", min: 0, max: 0, logic: { inputs: [0, 1], output: 2 } },
  not: {
    terminals: [
      { name: "A", dx: 0, dy: 0 },
      { name: "Q", dx: 3, dy: 0 },
    ],
    modes: ["digital"],
    defaultValue: 0,
    editable: false,
    unit: "",
    min: 0,
    max: 0,
    logic: { inputs: [0], output: 1 },
  },
};

export const ANALOG_KINDS: PartKind[] = ["battery", "resistor", "switch", "led", "bulb", "capacitor", "ammeter", "voltmeter"];
export const DIGITAL_KINDS: PartKind[] = ["input", "and", "or", "not", "nand", "xor", "led"];

export function kindsFor(mode: Mode): PartKind[] {
  return mode === "analog" ? ANALOG_KINDS : DIGITAL_KINDS;
}

export function isPartKind(k: unknown): k is PartKind {
  return typeof k === "string" && k in PART_INFO;
}

export function rotateOffset(dx: number, dy: number, rot: Rot): { dx: number; dy: number } {
  let x = dx;
  let y = dy;
  for (let i = 0; i < rot; i++) {
    const nx = -y;
    const ny = x;
    x = nx;
    y = ny;
  }
  return { dx: x, dy: y };
}

/** Poloha svorky v mřížce (celá čísla). */
export function termPos(part: Part, t: number): { x: number; y: number } {
  const def = PART_INFO[part.kind].terminals[t];
  if (!def) return { x: part.x, y: part.y };
  const r = rotateOffset(def.dx, def.dy, part.rot);
  return { x: part.x + r.dx, y: part.y + r.dy };
}

export const termKey = (ref: TermRef): string => `${ref.part}:${ref.t}`;

export function findPart(c: Circuit, id: string): Part | undefined {
  return c.parts.find((p) => p.id === id);
}

/** Jednotky s předponami: 4,7 kΩ, 100 µF, 20 mA. */
export function formatSI(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value)) return `– ${unit}`;
  const abs = Math.abs(value);
  if (abs === 0) return `0 ${unit}`;
  const steps: [number, string][] = [
    [1e6, "M"],
    [1e3, "k"],
    [1, ""],
    [1e-3, "m"],
    [1e-6, "µ"],
    [1e-9, "n"],
  ];
  for (const [f, p] of steps) {
    if (abs >= f * 0.9995) {
      const n = Number((value / f).toPrecision(digits));
      return `${String(n).replace(".", ",")} ${p}${unit}`;
    }
  }
  return `${Number(value.toExponential(2))} ${unit}`.replace(".", ",");
}
