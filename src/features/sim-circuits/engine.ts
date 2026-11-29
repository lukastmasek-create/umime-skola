/**
 * Analogový řešič: modifikovaná uzlová analýza (MNA) s vlastní Gaussovou eliminací.
 *  - baterie = ideální zdroj + vnitřní odpor, ampérmetr = zdroj 0 V s malým odporem,
 *  - kondenzátor = zpětná Eulerova metoda (companion model), v DC je rozpojený,
 *  - LED = Shockleyova dioda, Newtonova iterace s omezením kroku napětí.
 * Bez Reactu a bez prohlížeče, takže jde testovat pod node:test.
 */
import { PART_INFO, termKey, type Circuit, type Part, type PartKind } from "./parts";
import { PART_NAMES, W } from "./text";

export const R_ON = 0.01; // sepnutý spínač
export const G_OPEN = 1e-9; // rozepnutý spínač
export const G_MIN = 1e-12; // maličký svod, ať nejsou plovoucí uzly singulární
export const R_VOLTMETER = 1e7;
export const R_AMMETER = 1e-3;
export const R_BATTERY = 0.1; // vnitřní odpor baterie
export const FREEZE_DT = 1e-6; // „zmrazený“ krok: kondenzátor drží napětí
export const BULB_RATED_VOLTS = 6;

// LED: přibližně 1,9 V při 20 mA (červená).
export const LED_NVT = 1.8 * 0.025852;
export const LED_IS = 0.02 / (Math.exp(1.9 / LED_NVT) - 1);
const LED_VMAX = 3;

export type Severity = "info" | "warn" | "error";
export interface Warning {
  code: string;
  severity: Severity;
  text: string;
}

export interface SolveOptions {
  /** Časový krok v sekundách. Bez něj jsou kondenzátory rozpojené (ustálený stav). */
  dt?: number;
  /** Napětí kondenzátorů z minulého kroku, id součástky -> V. Chybějící = 0. */
  caps?: Record<string, number>;
}

export interface SolveResult {
  ok: boolean;
  hasGround: boolean;
  /** Napětí svorky ("id:t") vůči zemi. */
  termV: Record<string, number>;
  /** Číslo uzlu svorky (0 = zem). */
  termNet: Record<string, number>;
  /** Proud součástkou ze svorky 0 do svorky 1 (u baterie záporný, když dodává). */
  current: Record<string, number>;
  /** Napětí svorka 0 minus svorka 1. */
  voltage: Record<string, number>;
  /** Výkon V·I: kladný = spotřeba, záporný = dodávka. */
  power: Record<string, number>;
  /** Proud vodičem od svorky a ke svorce b. */
  wireCurrent: Record<string, number>;
  /** Napětí kondenzátorů po kroku. */
  caps: Record<string, number>;
  /** Jas LED/žárovky 0 až 1. */
  lit: Record<string, number>;
  warnings: Warning[];
  iterations: number;
  netCount: number;
}

export function emptyResult(): SolveResult {
  return {
    ok: true,
    hasGround: false,
    termV: {},
    termNet: {},
    current: {},
    voltage: {},
    power: {},
    wireCurrent: {},
    caps: {},
    lit: {},
    warnings: [],
    iterations: 0,
    netCount: 0,
  };
}

/** Gaussova eliminace s částečným výběrem pivotu. Vrací null při singulární matici. */
export function solveLinear(a: number[][], b: number[]): number[] | null {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    let best = Math.abs(m[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(m[r][col]);
      if (v > best) {
        best = v;
        piv = r;
      }
    }
    if (!(best > 1e-18) || !Number.isFinite(best)) return null;
    if (piv !== col) {
      const tmp = m[piv];
      m[piv] = m[col];
      m[col] = tmp;
    }
    const d = m[col][col];
    for (let r = col + 1; r < n; r++) {
      const f = m[r][col] / d;
      if (f === 0) continue;
      for (let k = col; k <= n; k++) m[r][k] -= f * m[col][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = m[r][n];
    for (let k = r + 1; k < n; k++) s -= m[r][k] * x[k];
    x[r] = s / m[r][r];
  }
  return x.every(Number.isFinite) ? x : null;
}

/** Proud LED (A) a její diferenciální vodivost (S) při napětí v. */
export function diode(v: number): { i: number; g: number } {
  const vv = Math.min(v, LED_VMAX);
  const e = Math.exp(vv / LED_NVT);
  return { i: LED_IS * (e - 1), g: Math.max((LED_IS / LED_NVT) * e, G_MIN) };
}

class UnionFind {
  private parent = new Map<string, string>();
  add(k: string) {
    if (!this.parent.has(k)) this.parent.set(k, k);
  }
  has(k: string) {
    return this.parent.has(k);
  }
  find(k: string): string {
    let r = k;
    while (this.parent.get(r) !== r) r = this.parent.get(r) as string;
    let c = k;
    while (this.parent.get(c) !== r) {
      const n = this.parent.get(c) as string;
      this.parent.set(c, r);
      c = n;
    }
    return r;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

/** Čitelný popisek: „Rezistor 2“. */
export function partLabel(c: Circuit, id: string): string {
  const p = c.parts.find((x) => x.id === id);
  if (!p) return id;
  const same = c.parts.filter((x) => x.kind === p.kind);
  const name = PART_NAMES[p.kind] ?? p.kind;
  return same.length > 1 ? `${name} ${same.indexOf(p) + 1}` : name;
}

export function isAnalog(kind: PartKind): boolean {
  return PART_INFO[kind].modes.includes("analog");
}

interface Elem {
  part: Part;
  na: number;
  nb: number;
}

function fmtA(a: number): string {
  const abs = Math.abs(a);
  return abs >= 1 ? `${abs.toFixed(1).replace(".", ",")} A` : `${(abs * 1000).toFixed(1).replace(".", ",")} mA`;
}

export function solveAnalog(c: Circuit, opts: SolveOptions = {}): SolveResult {
  const res = emptyResult();
  const parts = c.parts.filter((p) => isAnalog(p.kind));
  const ignored = c.parts.some((p) => !isAnalog(p.kind));
  if (ignored) res.warnings.push({ code: "gate-in-analog", severity: "info", text: W.gateInAnalog });
  if (parts.length === 0) return res;

  const dt = opts.dt;
  const capsPrev = opts.caps ?? {};

  // Uzly: svorky spojené vodiči.
  const uf = new UnionFind();
  for (const p of parts) PART_INFO[p.kind].terminals.forEach((_, t) => uf.add(`${p.id}:${t}`));
  const activeWires = c.wires.filter((w) => uf.has(termKey(w.a)) && uf.has(termKey(w.b)));
  for (const w of activeWires) uf.union(termKey(w.a), termKey(w.b));

  const firstBattery = parts.find((p) => p.kind === "battery");
  const groundKey = firstBattery ? `${firstBattery.id}:1` : `${parts[0].id}:0`;
  const groundRoot = uf.find(groundKey);
  res.hasGround = true;
  const netIndex = new Map<string, number>([[groundRoot, 0]]);
  const netOf = (key: string): number => {
    const r = uf.find(key);
    let i = netIndex.get(r);
    if (i === undefined) {
      i = netIndex.size;
      netIndex.set(r, i);
    }
    return i;
  };
  const elems: Elem[] = parts.map((p) => ({ part: p, na: netOf(`${p.id}:0`), nb: netOf(`${p.id}:1`) }));
  const nNets = netIndex.size;
  res.netCount = nNets;
  const nNodes = nNets - 1;

  const vsrc = elems.filter((e) => e.part.kind === "battery" || e.part.kind === "ammeter");
  const leds = elems.filter((e) => e.part.kind === "led");
  const size = nNodes + vsrc.length;

  const assemble = (lin: number[]) => {
    const A: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
    const z = new Array<number>(size).fill(0);
    const stampG = (na: number, nb: number, g: number) => {
      if (na > 0) A[na - 1][na - 1] += g;
      if (nb > 0) A[nb - 1][nb - 1] += g;
      if (na > 0 && nb > 0) {
        A[na - 1][nb - 1] -= g;
        A[nb - 1][na - 1] -= g;
      }
    };
    // Proud ieq tekoucí uvnitř prvku z a do b (paralelně s vodivostí): z[a] -= ieq, z[b] += ieq.
    const stampI = (na: number, nb: number, ieq: number) => {
      if (na > 0) z[na - 1] -= ieq;
      if (nb > 0) z[nb - 1] += ieq;
    };
    for (let i = 0; i < nNodes; i++) A[i][i] += G_MIN;
    let ledIdx = 0;
    let vIdx = 0;
    for (const e of elems) {
      const { part, na, nb } = e;
      switch (part.kind) {
        case "resistor":
        case "bulb":
          stampG(na, nb, 1 / Math.max(part.value, 1e-3));
          break;
        case "switch":
          stampG(na, nb, part.value >= 0.5 ? 1 / R_ON : G_OPEN);
          break;
        case "voltmeter":
          stampG(na, nb, 1 / R_VOLTMETER);
          break;
        case "capacitor": {
          if (dt && dt > 0) {
            const g = Math.max(part.value, 1e-12) / dt;
            stampG(na, nb, g);
            stampI(na, nb, -g * (capsPrev[part.id] ?? 0));
          } else {
            stampG(na, nb, G_OPEN);
          }
          break;
        }
        case "led": {
          const v0 = lin[ledIdx++];
          const d = diode(v0);
          stampG(na, nb, d.g);
          stampI(na, nb, d.i - d.g * v0);
          break;
        }
        case "battery":
        case "ammeter": {
          const row = nNodes + vIdx++;
          const r = part.kind === "battery" ? R_BATTERY : R_AMMETER;
          const E = part.kind === "battery" ? part.value : 0;
          if (na > 0) {
            A[row][na - 1] += 1;
            A[na - 1][row] += 1;
          }
          if (nb > 0) {
            A[row][nb - 1] -= 1;
            A[nb - 1][row] -= 1;
          }
          A[row][row] -= r;
          z[row] = E;
          break;
        }
        default:
          break;
      }
    }
    return { A, z };
  };

  let lin = leds.map(() => 0);
  let sol: number[] | null = null;
  let converged = leds.length === 0;
  let iterations = 0;
  const volt = (x: number[], n: number) => (n === 0 ? 0 : x[n - 1]);
  for (let it = 1; it <= 200; it++) {
    iterations = it;
    const { A, z } = assemble(lin);
    sol = solveLinear(A, z);
    if (!sol) break;
    if (leds.length === 0) {
      converged = true;
      break;
    }
    let maxd = 0;
    const next = leds.map((e, i) => {
      const vd = volt(sol as number[], e.na) - volt(sol as number[], e.nb);
      const d = vd - lin[i];
      maxd = Math.max(maxd, Math.abs(d));
      return lin[i] + Math.max(-0.25, Math.min(0.25, d));
    });
    if (maxd < 1e-8) {
      converged = true;
      break;
    }
    lin = next;
  }
  res.iterations = iterations;

  if (!sol) {
    res.ok = false;
    res.warnings.push({ code: "singular", severity: "error", text: W.singular });
    return res;
  }
  if (!converged) res.warnings.push({ code: "no-converge", severity: "warn", text: W.noConverge });

  // Výsledky na součástkách.
  const inj: Record<string, number> = {};
  let ledIdx = 0;
  let vIdx = 0;
  for (const e of elems) {
    const { part, na, nb } = e;
    const va = volt(sol, na);
    const vb = volt(sol, nb);
    const v = va - vb;
    let i = 0;
    switch (part.kind) {
      case "resistor":
      case "bulb":
        i = v / Math.max(part.value, 1e-3);
        break;
      case "switch":
        i = v * (part.value >= 0.5 ? 1 / R_ON : G_OPEN);
        break;
      case "voltmeter":
        i = v / R_VOLTMETER;
        break;
      case "capacitor":
        if (dt && dt > 0) {
          const g = Math.max(part.value, 1e-12) / dt;
          i = g * (v - (capsPrev[part.id] ?? 0));
        } else {
          i = v * G_OPEN;
        }
        res.caps[part.id] = v;
        break;
      case "led": {
        const v0 = lin[ledIdx++];
        const d = diode(v0);
        i = d.g * v + (d.i - d.g * v0);
        break;
      }
      case "battery":
      case "ammeter":
        i = sol[nNodes + vIdx++];
        break;
      default:
        break;
    }
    res.termV[`${part.id}:0`] = va;
    res.termV[`${part.id}:1`] = vb;
    res.termNet[`${part.id}:0`] = na;
    res.termNet[`${part.id}:1`] = nb;
    res.voltage[part.id] = v;
    res.current[part.id] = i;
    res.power[part.id] = v * i;
    inj[`${part.id}:0`] = -i;
    inj[`${part.id}:1`] = i;
  }
  if (![...Object.values(res.current), ...Object.values(res.voltage)].every(Number.isFinite)) {
    res.ok = false;
    res.warnings.push({ code: "invalid", severity: "error", text: W.invalid });
    return res;
  }

  for (const e of elems) {
    const p = e.part;
    if (p.kind === "led") res.lit[p.id] = Math.max(0, Math.min(1, res.current[p.id] / 0.02));
    if (p.kind === "bulb") {
      const rated = (BULB_RATED_VOLTS * BULB_RATED_VOLTS) / Math.max(p.value, 1e-3);
      res.lit[p.id] = Math.max(0, Math.min(1, res.power[p.id] / rated));
    }
  }

  res.wireCurrent = wireCurrents(activeWires, inj);
  res.warnings.push(...analogWarnings(c, parts, elems, res, uf, activeWires));
  return res;
}

function wireCurrents(wires: { id: string; a: { part: string; t: number }; b: { part: string; t: number } }[], inj: Record<string, number>) {
  const adj = new Map<string, { wire: string; other: string; isA: boolean }[]>();
  const link = (from: string, other: string, wire: string, isA: boolean) => {
    const list = adj.get(from) ?? [];
    list.push({ wire, other, isA });
    adj.set(from, list);
  };
  for (const w of wires) {
    const ka = termKey(w.a);
    const kb = termKey(w.b);
    link(ka, kb, w.id, true);
    link(kb, ka, w.id, false);
  }
  const out: Record<string, number> = {};
  for (const w of wires) out[w.id] = 0;
  const visited = new Set<string>();
  for (const root of adj.keys()) {
    if (visited.has(root)) continue;
    const order: { key: string; viaWire: string | null; parent: string | null; childIsA: boolean }[] = [];
    visited.add(root);
    order.push({ key: root, viaWire: null, parent: null, childIsA: false });
    for (let qi = 0; qi < order.length; qi++) {
      const cur = order[qi];
      for (const edge of adj.get(cur.key) ?? []) {
        if (visited.has(edge.other)) continue;
        visited.add(edge.other);
        // Hrana vede z cur do edge.other; edge.isA říká, že cur je konec „a“ drátu.
        order.push({ key: edge.other, viaWire: edge.wire, parent: cur.key, childIsA: !edge.isA });
      }
    }
    const sum = new Map<string, number>();
    for (let i = order.length - 1; i >= 0; i--) {
      const n = order[i];
      const s = (sum.get(n.key) ?? 0) + (inj[n.key] ?? 0);
      if (n.parent && n.viaWire) {
        // Proud z potomka k rodiči = součet vstřiků v podstromu.
        out[n.viaWire] = n.childIsA ? s : -s;
        sum.set(n.parent, (sum.get(n.parent) ?? 0) + s);
      }
    }
  }
  return out;
}

function analogWarnings(
  c: Circuit,
  parts: Part[],
  elems: Elem[],
  res: SolveResult,
  uf: UnionFind,
  wires: { a: { part: string; t: number }; b: { part: string; t: number } }[],
): Warning[] {
  const out: Warning[] = [];
  const batteries = parts.filter((p) => p.kind === "battery");
  const hasCharged = Object.values(res.caps).some((v) => Math.abs(v) > 1e-6);
  if (batteries.length === 0 && !hasCharged) out.push({ code: "no-source", severity: "info", text: W.noSource });

  // Zkraty.
  for (const b of batteries) {
    const name = partLabel(c, b.id);
    if (uf.find(`${b.id}:0`) === uf.find(`${b.id}:1`)) {
      out.push({ code: "short", severity: "error", text: W.shortDirect(name) });
      continue;
    }
    const delivered = -res.current[b.id];
    if (delivered > 3) out.push({ code: "short", severity: "error", text: W.shortBattery(name, fmtA(delivered)) });
  }

  // Plovoucí části: nedosažitelné ze země přes vodivé prvky.
  const adjacency = new Map<number, number[]>();
  const edge = (a: number, b: number) => {
    adjacency.set(a, [...(adjacency.get(a) ?? []), b]);
    adjacency.set(b, [...(adjacency.get(b) ?? []), a]);
  };
  for (const e of elems) {
    if (e.part.kind === "switch" && e.part.value < 0.5) continue;
    edge(e.na, e.nb);
  }
  const seen = new Set<number>([0]);
  const queue = [0];
  for (let qi = 0; qi < queue.length; qi++) {
    for (const n of adjacency.get(queue[qi]) ?? []) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  const floatingNets = new Set<number>();
  for (const e of elems) {
    if (!seen.has(e.na)) floatingNets.add(e.na);
    if (!seen.has(e.nb)) floatingNets.add(e.nb);
  }
  if (floatingNets.size > 0) {
    // Počet souvislých plovoucích částí.
    const comp = new Set<number>();
    let groups = 0;
    for (const n of floatingNets) {
      if (comp.has(n)) continue;
      groups++;
      const st = [n];
      comp.add(n);
      while (st.length) {
        const cur = st.pop() as number;
        for (const m of adjacency.get(cur) ?? []) {
          if (!comp.has(m)) {
            comp.add(m);
            st.push(m);
          }
        }
      }
    }
    out.push({ code: "floating", severity: "warn", text: W.floating(groups) });
  }

  // Nezapojené svorky.
  const wired = new Set<string>();
  for (const w of wires) {
    wired.add(termKey(w.a));
    wired.add(termKey(w.b));
  }
  const dangling: string[] = [];
  for (const p of parts) {
    PART_INFO[p.kind].terminals.forEach((def, t) => {
      if (!wired.has(`${p.id}:${t}`)) dangling.push(`${partLabel(c, p.id)} (${def.name})`);
    });
  }
  if (dangling.length > 0) {
    const shown = dangling.slice(0, 3).join(", ") + (dangling.length > 3 ? ` a ${dangling.length - 3} dalších` : "");
    out.push({ code: "dangling", severity: "info", text: W.dangling(shown) });
  }

  // Rozpojený obvod.
  if (
    batteries.length > 0 &&
    out.every((w) => w.severity !== "error") &&
    batteries.every((b) => Math.abs(res.current[b.id]) < 1e-5) &&
    !hasCharged
  ) {
    out.push({ code: "open", severity: "info", text: W.open });
  }

  // LED, žárovky, ampérmetry.
  for (const e of elems) {
    const p = e.part;
    const name = partLabel(c, p.id);
    if (p.kind === "led") {
      const i = res.current[p.id];
      if (i > 0.03) out.push({ code: "led-burn", severity: "warn", text: W.ledBurn(name, fmtA(i)) });
      else if (i > 1e-6 && i < 5e-4) out.push({ code: "led-dim", severity: "info", text: W.ledDim(name) });
    }
    if (p.kind === "bulb") {
      const rated = (BULB_RATED_VOLTS * BULB_RATED_VOLTS) / Math.max(p.value, 1e-3);
      if (res.power[p.id] > rated * 2) out.push({ code: "bulb-over", severity: "warn", text: W.bulbOver(name) });
    }
    if (p.kind === "ammeter" && Math.abs(res.current[p.id]) > 3 && out.every((w) => w.code !== "short")) {
      out.push({ code: "ammeter-parallel", severity: "warn", text: W.ammeterParallel(name) });
    }
  }
  return out;
}

export interface TransientSample {
  t: number;
  v: number;
}

/** Přechodový děj: vrací napětí na kondenzátoru v čase. */
export function simulateTransient(
  c: Circuit,
  probe: string,
  duration: number,
  steps: number,
  initial?: Record<string, number>,
): { samples: TransientSample[]; last: SolveResult } {
  const dt = duration / steps;
  let caps: Record<string, number> = { ...(initial ?? {}) };
  const samples: TransientSample[] = [{ t: 0, v: caps[probe] ?? 0 }];
  let last = solveAnalog(c, { dt, caps });
  for (let i = 1; i <= steps; i++) {
    last = solveAnalog(c, { dt, caps });
    if (!last.ok) break;
    caps = last.caps;
    samples.push({ t: i * dt, v: caps[probe] ?? 0 });
  }
  return { samples, last };
}

/** Za jak dlouho napětí na kondenzátoru dosáhne daného podílu ustálené hodnoty (např. 0,632 pro τ). */
export function timeToFraction(c: Circuit, capId: string, fraction = 1 - Math.exp(-1)): number | null {
  const dc = solveAnalog(c);
  if (!dc.ok || !(capId in dc.caps)) return null;
  const vFinal = dc.caps[capId];
  if (Math.abs(vFinal) < 1e-9) return null;
  const target = vFinal * fraction;
  const crossed = (v: number) => (vFinal > 0 ? v >= target : v <= target);
  let tMax = 1e-4;
  for (let round = 0; round < 14; round++, tMax *= 4) {
    const { samples } = simulateTransient(c, capId, tMax, 2000);
    if (samples.some((s) => crossed(s.v))) {
      const refine = simulateTransient(c, capId, tMax * 1.2, 6000).samples;
      for (let i = 1; i < refine.length; i++) {
        if (crossed(refine[i].v)) {
          const a = refine[i - 1];
          const b = refine[i];
          const k = (target - a.v) / (b.v - a.v || 1);
          return a.t + k * (b.t - a.t);
        }
      }
    }
  }
  return null;
}
