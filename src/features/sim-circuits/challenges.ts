import { solveAnalog, timeToFraction } from "./engine";
import { solveDigital } from "./digital";
import { buildCircuit } from "./examples";
import { formatSI, type Circuit, type Mode, type Part } from "./parts";
import { CHK, CH_TEXT } from "./text";

export interface CheckItem {
  ok: boolean;
  text: string;
}
export interface CheckResult {
  ok: boolean;
  items: CheckItem[];
}
export interface Challenge {
  id: string;
  mode: Mode;
  start: () => Circuit;
  check: (c: Circuit) => CheckResult;
}

const done = (items: CheckItem[]): CheckResult => ({ ok: items.length > 0 && items.every((i) => i.ok), items });
const kindOf = (c: Circuit, k: Part["kind"]) => c.parts.filter((p) => p.kind === k);
const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);
const amps = (i: number) => formatSI(Math.abs(i), "A");
const volts = (v: number) => formatSI(Math.abs(v), "V");

function series(c: Circuit): CheckResult {
  const batt = kindOf(c, "battery")[0];
  const rs = kindOf(c, "resistor");
  if (!batt || rs.length < 2) return done([{ ok: false, text: CHK.needParts("baterie a dva rezistory") }]);
  const r = solveAnalog(c);
  const items: CheckItem[] = [{ ok: true, text: CHK.okBatteryR }];
  const [a, b] = rs;
  const ia = Math.abs(r.current[a.id]);
  const ib = Math.abs(r.current[b.id]);
  if (ia < 1e-5 || ib < 1e-5) return done([...items, { ok: false, text: CHK.noCurrent }]);
  const same = rel(ia, ib) < 0.02;
  items.push({ ok: same, text: same ? CHK.sameCurrent(amps(ia)) : CHK.differentCurrent(amps(ia), amps(ib)) });
  const sum = Math.abs(r.voltage[a.id]) + Math.abs(r.voltage[b.id]);
  const vb = Math.abs(r.voltage[batt.id]);
  const good = rel(sum, vb) < 0.03 && Math.abs(r.voltage[a.id]) < vb * 0.97 && Math.abs(r.voltage[b.id]) < vb * 0.97;
  items.push({ ok: good, text: good ? CHK.sumVoltages(volts(sum), volts(vb)) : CHK.sumWrong(volts(sum), volts(vb)) });
  return done(items);
}

function parallel(c: Circuit): CheckResult {
  const batt = kindOf(c, "battery")[0];
  const rs = kindOf(c, "resistor");
  if (!batt || rs.length < 2) return done([{ ok: false, text: CHK.needParts("baterie a dva rezistory") }]);
  const r = solveAnalog(c);
  const vb = Math.abs(r.voltage[batt.id]);
  if (Math.abs(r.current[batt.id]) < 1e-5) return done([{ ok: false, text: CHK.noCurrent }]);
  const items: CheckItem[] = [{ ok: true, text: CHK.okBatteryR }];
  for (const p of rs.slice(0, 2)) {
    const v = Math.abs(r.voltage[p.id]);
    const ok = rel(v, vb) < 0.03;
    items.push({ ok, text: ok ? CHK.fullVoltage(volts(v), volts(vb)) : CHK.notFullVoltage(volts(v), volts(vb)) });
  }
  const total = Math.abs(r.current[batt.id]);
  const sum = rs.slice(0, 2).reduce((s, p) => s + Math.abs(r.current[p.id]), 0);
  const ok = rel(total, sum) < 0.03;
  items.push({ ok, text: ok ? CHK.sumCurrents(amps(total)) : CHK.sumCurrentsWrong(amps(total), amps(sum)) });
  return done(items);
}

function divider(c: Circuit): CheckResult {
  const batt = kindOf(c, "battery")[0];
  const rs = kindOf(c, "resistor");
  const vm = kindOf(c, "voltmeter")[0];
  if (!batt || rs.length < 2) return done([{ ok: false, text: CHK.needParts("baterie a dva rezistory") }]);
  if (!vm) return done([{ ok: false, text: CHK.needVoltmeter }]);
  const r = solveAnalog(c);
  const reading = Math.abs(r.voltage[vm.id]);
  const items: CheckItem[] = [];
  const ok = Math.abs(reading - 3) <= 0.15;
  items.push({ ok, text: ok ? CHK.readingOk(volts(reading)) : CHK.readingBad(volts(reading), "3 V") });
  items.push({ ok: Math.abs(batt.value - 9) < 0.5, text: CHK.batteryNine });
  const draw = Math.abs(r.current[batt.id]);
  const low = draw > 1e-6 && draw < 0.02;
  items.push({ ok: low, text: low ? CHK.lowDraw(amps(draw)) : draw <= 1e-6 ? CHK.noCurrent : CHK.highDraw(amps(draw)) });
  return done(items);
}

function ledResistor(c: Circuit): CheckResult {
  const led = kindOf(c, "led")[0];
  const rs = kindOf(c, "resistor");
  if (!led) return done([{ ok: false, text: CHK.needLed }]);
  if (rs.length === 0) return done([{ ok: false, text: CHK.needResistor }]);
  const r = solveAnalog(c);
  const i = r.current[led.id];
  const items: CheckItem[] = [];
  const ok = i >= 0.008 && i <= 0.022 && (r.lit[led.id] ?? 0) > 0.3;
  items.push({ ok, text: ok ? CHK.ledOk(amps(i)) : i > 0.022 ? CHK.ledTooHigh(amps(i)) : CHK.ledTooLow(amps(Math.max(i, 0))) });
  const inSeries = rs.some((p) => rel(Math.abs(r.current[p.id]), Math.abs(i)) < 0.05 && Math.abs(i) > 1e-5);
  items.push({ ok: inSeries, text: inSeries ? CHK.ledSeries : CHK.ledNotSeries });
  return done(items);
}

const TAU_TARGET = 0.1;
function rc(c: Circuit): CheckResult {
  const batt = kindOf(c, "battery")[0];
  const res = kindOf(c, "resistor")[0];
  const cap = kindOf(c, "capacitor")[0];
  if (!batt || !res || !cap) return done([{ ok: false, text: CHK.needRC }]);
  const tau = timeToFraction(c, cap.id);
  if (tau === null) return done([{ ok: false, text: CHK.tauNone }]);
  const ok = Math.abs(tau - TAU_TARGET) <= TAU_TARGET * 0.15;
  return done([{ ok, text: CHK.tauMeasured(formatSI(tau, "s"), formatSI(TAU_TARGET, "s")) }]);
}

function truth(c: Circuit, f: (a: number, b: number) => boolean): CheckResult {
  const inputs = kindOf(c, "input");
  const led = kindOf(c, "led")[0];
  if (inputs.length < 2 || !led) return done([{ ok: false, text: CHK.needInputsLed }]);
  const items: CheckItem[] = [];
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const test: Circuit = {
      ...c,
      parts: c.parts.map((p) => (p.id === inputs[0].id ? { ...p, value: a } : p.id === inputs[1].id ? { ...p, value: b } : p)),
    };
    const lit = !!solveDigital(test).lit[led.id];
    const ok = lit === f(a, b);
    items.push({ ok, text: ok ? CHK.rowOk(a, b, lit) : CHK.rowBad(a, b, lit) });
  }
  return done(items);
}

export const CHALLENGES: Challenge[] = [
  {
    id: "series",
    mode: "analog",
    start: () => buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 10, 4, 330], ["resistor", 18, 4, 680]]),
    check: series,
  },
  {
    id: "parallel",
    mode: "analog",
    start: () => buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 12, 4, 100], ["resistor", 12, 12, 220]]),
    check: parallel,
  },
  {
    id: "divider",
    mode: "analog",
    start: () =>
      buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 10, 4, 1000], ["resistor", 18, 8, 1000, 1], ["voltmeter", 26, 8, 0, 1]]),
    check: divider,
  },
  {
    id: "led",
    mode: "analog",
    start: () => buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 10, 4, 3300], ["led", 18, 4]]),
    check: ledResistor,
  },
  {
    id: "rc",
    mode: "analog",
    start: () =>
      buildCircuit(
        [["battery", 3, 12, 5, 1], ["resistor", 10, 4, 4700], ["capacitor", 18, 8, 0.0001, 1]],
        [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1]],
      ),
    check: rc,
  },
  {
    id: "and",
    mode: "digital",
    start: () => buildCircuit([["input", 3, 4, 0], ["input", 3, 12, 0], ["led", 22, 8]]),
    check: (c) => truth(c, (a, b) => a === 1 && b === 1),
  },
  {
    id: "xor",
    mode: "digital",
    start: () => buildCircuit([["input", 3, 4, 0], ["input", 3, 12, 0], ["led", 26, 8]]),
    check: (c) => {
      const base = truth(c, (a, b) => a !== b);
      const noXor = kindOf(c, "xor").length === 0;
      return done([{ ok: noXor, text: noXor ? CHK.noXorGate : CHK.usedXorGate }, ...base.items]);
    },
  },
];

export function challengeText(id: string) {
  return CH_TEXT[id];
}
