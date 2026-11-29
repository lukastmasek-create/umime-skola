import { PART_INFO, type Circuit, type PartKind, type Rot } from "./parts";

/** [druh, x, y, hodnota?, otočení?] */
export type PartSpec = [PartKind, number, number, number?, Rot?];
/** [index součástky, svorka, index součástky, svorka], indexy od nuly. */
export type WireSpec = [number, number, number, number];

export function buildCircuit(parts: PartSpec[], wires: WireSpec[] = []): Circuit {
  return {
    parts: parts.map(([kind, x, y, value, rot], i) => ({
      id: `p${i + 1}`,
      kind,
      x,
      y,
      rot: rot ?? 0,
      value: value ?? PART_INFO[kind].defaultValue,
    })),
    wires: wires.map(([pa, ta, pb, tb], i) => ({
      id: `w${i + 1}`,
      a: { part: `p${pa + 1}`, t: ta },
      b: { part: `p${pb + 1}`, t: tb },
    })),
  };
}

export interface Example {
  id: string;
  title: string;
  mode: "analog" | "digital";
  build: () => Circuit;
}

export const EXAMPLES: Example[] = [
  {
    id: "led",
    title: "LED s předřadným rezistorem",
    mode: "analog",
    build: () =>
      buildCircuit(
        [
          ["battery", 4, 14, 9, 1],
          ["resistor", 10, 6, 470],
          ["led", 18, 6],
          ["ammeter", 22, 10],
        ],
        [
          [0, 0, 1, 0],
          [1, 1, 2, 0],
          [2, 1, 3, 0],
          [3, 1, 0, 1],
        ],
      ),
  },
  {
    id: "divider",
    title: "Dělič napětí",
    mode: "analog",
    build: () =>
      buildCircuit(
        [
          ["battery", 4, 14, 9, 1],
          ["resistor", 10, 6, 1000],
          ["resistor", 16, 8, 2000, 1],
          ["voltmeter", 22, 8, 0, 1],
        ],
        [
          [0, 0, 1, 0],
          [1, 1, 2, 0],
          [2, 1, 0, 1],
          [3, 0, 2, 0],
          [3, 1, 2, 1],
        ],
      ),
  },
  {
    id: "rc",
    title: "Nabíjení kondenzátoru (RC)",
    mode: "analog",
    build: () =>
      buildCircuit(
        [
          ["battery", 4, 14, 5, 1],
          ["switch", 8, 6, 1],
          ["resistor", 14, 6, 1000],
          ["capacitor", 20, 8, 0.0001, 1],
          ["voltmeter", 26, 8, 0, 1],
        ],
        [
          [0, 0, 1, 0],
          [1, 1, 2, 0],
          [2, 1, 3, 0],
          [3, 1, 0, 1],
          [4, 0, 3, 0],
          [4, 1, 3, 1],
        ],
      ),
  },
  {
    id: "and",
    title: "Hradlo AND se dvěma vstupy",
    mode: "digital",
    build: () =>
      buildCircuit(
        [
          ["input", 3, 5, 1],
          ["input", 3, 11, 0],
          ["and", 12, 7],
          ["led", 20, 8],
        ],
        [
          [0, 0, 2, 0],
          [1, 0, 2, 1],
          [2, 2, 3, 0],
        ],
      ),
  },
];
