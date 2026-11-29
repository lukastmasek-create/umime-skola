/** Digitální režim: logická hradla, vstupy a LED. Hodnoty 0/1, nezapojený vstup se bere jako 0. */
import { PART_INFO, termKey, type Circuit, type Part, type PartKind } from "./parts";
import { partLabel, type Warning } from "./engine";
import { W } from "./text";

export type Bit = 0 | 1;

export function gateEval(kind: PartKind, a: Bit, b: Bit = 0): Bit {
  switch (kind) {
    case "and":
      return (a & b) as Bit;
    case "or":
      return (a | b) as Bit;
    case "not":
      return (a ? 0 : 1) as Bit;
    case "nand":
      return (a & b ? 0 : 1) as Bit;
    case "xor":
      return (a ^ b) as Bit;
    default:
      return 0;
  }
}

export interface DigitalResult {
  /** Hodnota na svorce ("id:t"); null = nikdo nedrží (plovoucí). */
  term: Record<string, Bit | null>;
  /** LED svítí. */
  lit: Record<string, boolean>;
  warnings: Warning[];
  stable: boolean;
}

const isDigital = (p: Part) => PART_INFO[p.kind].modes.includes("digital");

export function solveDigital(c: Circuit): DigitalResult {
  const parts = c.parts.filter(isDigital);
  const out: DigitalResult = { term: {}, lit: {}, warnings: [], stable: true };
  if (c.parts.some((p) => !isDigital(p))) out.warnings.push({ code: "analog-in-digital", severity: "info", text: W.analogInDigital });
  if (parts.length === 0) return out;

  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let r = k;
    while (parent.get(r) !== r) r = parent.get(r) as string;
    parent.set(k, r);
    return r;
  };
  for (const p of parts) PART_INFO[p.kind].terminals.forEach((_, t) => parent.set(`${p.id}:${t}`, `${p.id}:${t}`));
  for (const w of c.wires) {
    const ka = termKey(w.a);
    const kb = termKey(w.b);
    if (parent.has(ka) && parent.has(kb)) parent.set(find(ka), find(kb));
  }

  const drivers = parts.filter((p) => p.kind === "input" || PART_INFO[p.kind].logic);
  let net = new Map<string, Bit | null>();
  let conflict = false;
  let stable = false;
  let floatingInputs = new Set<string>();
  for (let iter = 0; iter < 64; iter++) {
    const next = new Map<string, Bit | null>();
    const seen = new Map<string, Bit[]>();
    floatingInputs = new Set();
    const read = (p: Part, t: number): Bit => {
      const v = net.get(find(`${p.id}:${t}`));
      if (v === undefined || v === null) {
        floatingInputs.add(`${partLabel(c, p.id)} (${PART_INFO[p.kind].terminals[t].name})`);
        return 0;
      }
      return v;
    };
    for (const d of drivers) {
      const logic = PART_INFO[d.kind].logic;
      let value: Bit;
      let outT: number;
      if (d.kind === "input") {
        value = d.value >= 0.5 ? 1 : 0;
        outT = 0;
      } else if (logic) {
        const a = read(d, logic.inputs[0]);
        const b = logic.inputs.length > 1 ? read(d, logic.inputs[1]) : 0;
        value = gateEval(d.kind, a, b);
        outT = logic.output;
      } else continue;
      const k = find(`${d.id}:${outT}`);
      seen.set(k, [...(seen.get(k) ?? []), value]);
    }
    conflict = false;
    for (const [k, vals] of seen) {
      if (vals.every((v) => v === vals[0])) next.set(k, vals[0]);
      else {
        conflict = true;
        next.set(k, null);
      }
    }
    let same = next.size === net.size;
    if (same) for (const [k, v] of next) if (net.get(k) !== v) same = false;
    net = next;
    if (same) {
      stable = true;
      break;
    }
  }

  out.stable = stable;
  for (const p of parts) {
    PART_INFO[p.kind].terminals.forEach((_, t) => {
      out.term[`${p.id}:${t}`] = net.get(find(`${p.id}:${t}`)) ?? null;
    });
    if (p.kind === "led") out.lit[p.id] = out.term[`${p.id}:0`] === 1;
  }
  if (!stable) out.warnings.push({ code: "oscillates", severity: "warn", text: W.digitalOscillates });
  if (conflict) out.warnings.push({ code: "conflict", severity: "error", text: W.digitalConflict });
  if (floatingInputs.size > 0) {
    out.warnings.push({ code: "floating-input", severity: "warn", text: W.digitalFloating([...floatingInputs].slice(0, 4).join(", ")) });
  }
  if (!parts.some((p) => p.kind === "led")) out.warnings.push({ code: "no-led", severity: "info", text: W.digitalNoLed });
  return out;
}
