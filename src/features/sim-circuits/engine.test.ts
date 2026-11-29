import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LED_NVT,
  R_AMMETER,
  R_BATTERY,
  diode,
  simulateTransient,
  solveAnalog,
  solveLinear,
  timeToFraction,
} from "./engine";
import { gateEval, solveDigital } from "./digital";
import { buildCircuit } from "./examples";
import { addPart, addWire, clampValue, movePart, removePart, sanitizeCircuit } from "./editor";
import { emptyCircuit } from "./editor";
import { COLS, termPos } from "./parts";

const near = (a: number, b: number, rel = 1e-4, msg = "") => {
  const tol = Math.max(Math.abs(b) * rel, 1e-9);
  assert.ok(Math.abs(a - b) <= tol, `${msg} očekáváno ${b}, je ${a}`);
};

test("Gaussova eliminace řeší známou soustavu a pozná singulární matici", () => {
  const x = solveLinear([[2, 1], [1, 3]], [5, 10]);
  assert.ok(x);
  near(x[0], 1);
  near(x[1], 3);
  assert.equal(solveLinear([[1, 2], [2, 4]], [1, 2]), null);
  // vyžaduje prohození řádků (nulový pivot)
  const y = solveLinear([[0, 1], [1, 0]], [3, 4]);
  assert.deepEqual(y, [4, 3]);
});

test("Ohmův zákon: 9 V a 470 ohmů", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 470]],
    [[0, 0, 1, 0], [1, 1, 0, 1]],
  );
  const r = solveAnalog(c);
  assert.ok(r.ok);
  const expected = 9 / (470 + R_BATTERY);
  near(r.current.p2, expected, 1e-6);
  near(r.voltage.p2, expected * 470, 1e-6);
  near(r.power.p2, expected * expected * 470, 1e-6);
  // baterie dodává: proud záporný, výkon záporný
  near(r.current.p1, -expected, 1e-6);
  assert.ok(r.power.p1 < 0);
});

test("bilance výkonu: součet výkonů je nula", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 12], ["resistor", 8, 2, 100], ["resistor", 8, 8, 220], ["resistor", 14, 8, 330]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [1, 1, 3, 0], [2, 1, 0, 1], [3, 1, 0, 1]],
  );
  const r = solveAnalog(c);
  const sum = Object.values(r.power).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum) < 1e-9, `součet ${sum}`);
});

test("dělič napětí 1 k + 2 k z 9 V dává 6 V na dolním rezistoru, voltmetr to ukáže", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 1000], ["resistor", 14, 2, 2000], ["voltmeter", 20, 2]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1], [3, 0, 2, 0], [3, 1, 2, 1]],
  );
  const r = solveAnalog(c);
  near(r.voltage.p3, 6, 2e-3);
  near(r.voltage.p4, 6, 2e-3);
  near(r.voltage.p2, 3, 2e-3);
});

test("paralelní rezistory: 100 Ω || 100 Ω z 10 V", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 10], ["resistor", 8, 2, 100], ["resistor", 8, 8, 100]],
    [[0, 0, 1, 0], [0, 0, 2, 0], [1, 1, 0, 1], [2, 1, 0, 1]],
  );
  const r = solveAnalog(c);
  const total = 10 / (50 + R_BATTERY);
  near(-r.current.p1, total, 1e-6);
  near(r.current.p2, total / 2, 1e-6);
  near(r.current.p3, total / 2, 1e-6);
});

test("proud vodiči odpovídá proudu baterie (KCL na uzlech)", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 10], ["resistor", 8, 2, 100], ["resistor", 8, 8, 100]],
    [[0, 0, 1, 0], [0, 0, 2, 0], [1, 1, 0, 1], [2, 1, 0, 1]],
  );
  const r = solveAnalog(c);
  const total = -r.current.p1;
  // w1: baterie+ -> R1.A; w2: baterie+ -> R2.A; w1 + w2 musí dát celek
  near(r.wireCurrent.w1 + r.wireCurrent.w2, total, 1e-6);
  near(r.wireCurrent.w3, total / 2, 1e-6);
});

test("ampérmetr v sérii měří proud, rozepnutý spínač ho zastaví", () => {
  const build = (sw: number) =>
    buildCircuit(
      [["battery", 2, 2, 5], ["switch", 6, 2, sw], ["ammeter", 10, 2], ["resistor", 14, 2, 1000]],
      [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 3, 0], [3, 1, 0, 1]],
    );
  const on = solveAnalog(build(1));
  near(on.current.p3, 5 / (1000 + R_BATTERY + R_AMMETER + 0.01), 1e-4);
  const off = solveAnalog(build(0));
  assert.ok(Math.abs(off.current.p3) < 1e-8);
  assert.ok(off.warnings.some((w) => w.code === "open"));
});

test("LED s rezistorem 330 Ω z 9 V: proud je konzistentní s diodovou rovnicí", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 330], ["led", 14, 2]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1]],
  );
  const r = solveAnalog(c);
  assert.ok(r.ok);
  const vd = r.voltage.p3;
  const i = r.current.p3;
  assert.ok(vd > 1.7 && vd < 2.1, `Vf ${vd}`);
  near(i, (9 - vd) / (330 + R_BATTERY), 1e-4);
  near(diode(vd).i, i, 5e-3);
  assert.ok(i > 0.015 && i < 0.025);
  assert.ok(r.lit.p3 > 0.7);
  assert.ok(Math.abs(LED_NVT - 0.04653) < 1e-4);
});

test("LED zapojená opačně nevede", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 330], ["led", 14, 2]],
    [[0, 0, 1, 0], [1, 1, 2, 1], [2, 0, 0, 1]],
  );
  const r = solveAnalog(c);
  assert.ok(Math.abs(r.current.p3) < 1e-6);
  assert.equal(r.lit.p3, 0);
});

test("LED přímo na baterii: varování před zkratem/shořením, výpočet nespadne", () => {
  const c = buildCircuit([["battery", 2, 2, 9], ["led", 8, 2]], [[0, 0, 1, 0], [1, 1, 0, 1]]);
  const r = solveAnalog(c);
  assert.ok(r.ok);
  assert.ok(r.warnings.some((w) => w.code === "short" || w.code === "led-burn"));
  assert.ok(Number.isFinite(r.current.p2));
});

test("zkrat baterie vodičem je pojmenovaný a konečný", () => {
  const c = buildCircuit([["battery", 2, 2, 9]], [[0, 0, 0, 1]]);
  const r = solveAnalog(c);
  assert.ok(r.warnings.some((w) => w.code === "short" && w.severity === "error"));
  assert.ok(Number.isFinite(r.current.p1));
});

test("zkrat přes rezistor 0,1 Ω dá varování", () => {
  const c = buildCircuit([["battery", 2, 2, 12], ["resistor", 8, 2, 0.1]], [[0, 0, 1, 0], [1, 1, 0, 1]]);
  const r = solveAnalog(c);
  assert.ok(r.warnings.some((w) => w.code === "short"));
});

test("plovoucí část a nezapojené svorky: žádné NaN a české varování", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 100], ["resistor", 14, 2, 100]],
    [[0, 0, 1, 0]],
  );
  const r = solveAnalog(c);
  assert.ok(r.ok);
  assert.ok(Object.values(r.termV).every(Number.isFinite));
  assert.ok(r.warnings.some((w) => w.code === "floating"));
  assert.ok(r.warnings.some((w) => w.code === "dangling"));
});

test("dvě baterie proti sobě nejsou singulární díky vnitřnímu odporu", () => {
  const c = buildCircuit([["battery", 2, 2, 9], ["battery", 8, 2, 5]], [[0, 0, 1, 0], [0, 1, 1, 1]]);
  const r = solveAnalog(c);
  assert.ok(r.ok);
  near(Math.abs(r.current.p1), 4 / (2 * R_BATTERY), 1e-6);
});

test("prázdný obvod a obvod bez zdroje", () => {
  assert.ok(solveAnalog(emptyCircuit()).ok);
  const r = solveAnalog(buildCircuit([["resistor", 2, 2, 100]]));
  assert.ok(r.warnings.some((w) => w.code === "no-source"));
});

test("RC: τ = R·C a nabití na 63,2 % po τ", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 5], ["resistor", 8, 2, 1000], ["capacitor", 14, 2, 0.0001]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1]],
  );
  const tau = (1000 + R_BATTERY) * 0.0001;
  const measured = timeToFraction(c, "p3");
  assert.ok(measured !== null);
  near(measured, tau, 0.01);
  const { samples } = simulateTransient(c, "p3", 5 * tau, 5000);
  const at = (t: number) => samples.reduce((best, s) => (Math.abs(s.t - t) < Math.abs(best.t - t) ? s : best)).v;
  near(at(tau), 5 * (1 - Math.exp(-1)), 0.01);
  near(at(5 * tau), 5 * (1 - Math.exp(-5)), 0.01);
});

test("RC: vybíjení kondenzátoru přes rezistor je exponenciální", () => {
  const c = buildCircuit([["resistor", 2, 2, 2000], ["capacitor", 8, 2, 0.001]], [[0, 0, 1, 0], [0, 1, 1, 1]]);
  const tau = 2000 * 0.001;
  const { samples } = simulateTransient(c, "p2", tau, 2000, { p2: 10 });
  near(samples[samples.length - 1].v, 10 * Math.exp(-1), 0.01);
});

test("LED s kondenzátorem a časovým krokem se řeší bez problémů", () => {
  const c = buildCircuit(
    [["battery", 2, 2, 9], ["resistor", 8, 2, 330], ["led", 14, 2], ["capacitor", 20, 2, 0.001]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 3, 0], [3, 1, 0, 1]],
  );
  const { last } = simulateTransient(c, "p4", 1, 200);
  assert.ok(last.ok);
  assert.ok(Number.isFinite(last.current.p3));
});

test("hradla: pravdivostní tabulky", () => {
  const table = (k: "and" | "or" | "nand" | "xor") => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => gateEval(k, a as 0 | 1, b as 0 | 1));
  assert.deepEqual(table("and"), [0, 0, 0, 1]);
  assert.deepEqual(table("or"), [0, 1, 1, 1]);
  assert.deepEqual(table("nand"), [1, 1, 1, 0]);
  assert.deepEqual(table("xor"), [0, 1, 1, 0]);
  assert.equal(gateEval("not", 0), 1);
  assert.equal(gateEval("not", 1), 0);
});

test("digitální obvod: vstupy -> AND -> LED", () => {
  for (const [a, b, lit] of [[0, 0, false], [1, 0, false], [1, 1, true]] as const) {
    const c = buildCircuit(
      [["input", 2, 2, a], ["input", 2, 8, b], ["and", 10, 4], ["led", 18, 5]],
      [[0, 0, 2, 0], [1, 0, 2, 1], [2, 2, 3, 0]],
    );
    const r = solveDigital(c);
    assert.equal(r.lit.p4, lit, `${a}${b}`);
    assert.ok(r.stable);
  }
});

test("digitální obvod: řetězec NAND + NOT = AND a zpětná vazba NOT kmitá", () => {
  const chain = buildCircuit(
    [["input", 2, 2, 1], ["input", 2, 8, 1], ["nand", 8, 4], ["not", 16, 5], ["led", 24, 5]],
    [[0, 0, 2, 0], [1, 0, 2, 1], [2, 2, 3, 0], [3, 1, 4, 0]],
  );
  assert.equal(solveDigital(chain).lit.p5, true);
  const loop = buildCircuit([["not", 4, 4]], [[0, 1, 0, 0]]);
  const r = solveDigital(loop);
  assert.equal(r.stable, false);
  assert.ok(r.warnings.some((w) => w.code === "oscillates"));
});

test("digitální: nezapojený vstup a konflikt výstupů se hlásí", () => {
  const c = buildCircuit([["and", 4, 4], ["led", 12, 5]], [[0, 2, 1, 0]]);
  assert.ok(solveDigital(c).warnings.some((w) => w.code === "floating-input"));
  const conflict = buildCircuit([["input", 2, 2, 1], ["input", 2, 6, 0], ["led", 10, 4]], [[0, 0, 2, 0], [1, 0, 2, 0]]);
  assert.ok(solveDigital(conflict).warnings.some((w) => w.code === "conflict"));
});

test("editor: duplicitní vodič, mazání součástky a posun v mřížce", () => {
  let c = emptyCircuit();
  const a = addPart(c, "resistor", 4, 4);
  c = addPart(a.circuit, "resistor", 10, 4).circuit;
  const w1 = addWire(c, { part: "p1", t: 1 }, { part: "p2", t: 0 });
  assert.ok(w1);
  assert.equal(addWire(w1, { part: "p2", t: 0 }, { part: "p1", t: 1 }), null);
  assert.equal(addWire(w1, { part: "p1", t: 0 }, { part: "p1", t: 0 }), null);
  assert.equal(addWire(w1, { part: "p9", t: 0 }, { part: "p1", t: 0 }), null);
  assert.equal(removePart(w1, "p1").wires.length, 0);
  const moved = movePart(w1, "p1", 500, -5);
  const p = moved.parts[0];
  assert.ok(termPos(p, 1).x <= COLS && p.y >= 0);
  assert.equal(clampValue("resistor", -3) > 0, true);
});

test("sanitizeCircuit odmítne nesmysly a opraví souřadnice", () => {
  assert.equal(sanitizeCircuit(null), null);
  assert.equal(sanitizeCircuit({ parts: "x", wires: [] }), null);
  assert.equal(sanitizeCircuit({ parts: [{ id: "a", kind: "nope", x: 1, y: 1, rot: 0, value: 1 }], wires: [] }), null);
  const ok = sanitizeCircuit({
    parts: [{ id: "p1", kind: "resistor", x: 9999, y: 2, rot: 0, value: 100 }],
    wires: [{ id: "w1", a: { part: "p1", t: 0 }, b: { part: "zzz", t: 0 } }],
  });
  assert.ok(ok);
  assert.equal(ok.wires.length, 0);
  assert.ok(ok.parts[0].x <= COLS);
});

import { parseSI } from "./editor";
import { formatSI } from "./parts";

test("zadávání hodnot s předponami a formátování", () => {
  assert.equal(parseSI("4,7k"), 4700);
  near(parseSI("100u") as number, 0.0001, 1e-9);
  assert.equal(parseSI("2.2 kΩ"), 2200);
  near(parseSI("47 µF") as number, 47e-6, 1e-9);
  assert.equal(parseSI("1M"), 1e6);
  assert.equal(parseSI("abc"), null);
  assert.equal(formatSI(4700, "Ω"), "4,7 kΩ");
  assert.equal(formatSI(0.0123, "A"), "12,3 mA");
  assert.equal(formatSI(0, "V"), "0 V");
});
