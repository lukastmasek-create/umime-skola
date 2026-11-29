import { test } from "node:test";
import assert from "node:assert/strict";
import { CHALLENGES } from "./challenges";
import { buildCircuit } from "./examples";
import { setValue } from "./editor";

const get = (id: string) => CHALLENGES.find((c) => c.id === id)!;

test("každý úkol má zadání, začíná nesplněný a neshodí kontrolu", () => {
  for (const ch of CHALLENGES) {
    const r = ch.check(ch.start());
    assert.equal(r.ok, false, ch.id);
  }
});

test("sériový úkol: správné zapojení projde, paralelní ne", () => {
  const good = buildCircuit(
    [["battery", 3, 12, 9, 1], ["resistor", 10, 4, 330], ["resistor", 18, 4, 680]],
    [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1]],
  );
  assert.equal(get("series").check(good).ok, true);
  const par = buildCircuit(
    [["battery", 3, 12, 9, 1], ["resistor", 10, 4, 330], ["resistor", 18, 4, 680]],
    [[0, 0, 1, 0], [0, 0, 2, 0], [1, 1, 0, 1], [2, 1, 0, 1]],
  );
  assert.equal(get("series").check(par).ok, false);
  assert.equal(get("parallel").check(par).ok, true);
});

test("dělič: 2 k + 1 k dává 3 V, 1 k + 1 k ne", () => {
  const wires: [number, number, number, number][] = [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1], [3, 0, 2, 0], [3, 1, 2, 1]];
  const bad = buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 10, 4, 1000], ["resistor", 18, 8, 1000, 1], ["voltmeter", 26, 8, 0, 1]], wires);
  assert.equal(get("divider").check(bad).ok, false);
  const good = setValue(bad, "p2", 2000);
  assert.equal(get("divider").check(good).ok, true);
});

test("LED: 3,3 k je málo proudu, 470 Ω projde, 10 Ω je moc", () => {
  const wires: [number, number, number, number][] = [[0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1]];
  const base = buildCircuit([["battery", 3, 12, 9, 1], ["resistor", 10, 4, 3300], ["led", 18, 4]], wires);
  assert.equal(get("led").check(base).ok, false);
  assert.equal(get("led").check(setValue(base, "p2", 470)).ok, true);
  assert.equal(get("led").check(setValue(base, "p2", 10)).ok, false);
});

test("RC: 4,7 k není 0,1 s, 1 k s 100 µF ano", () => {
  const c = get("rc").start();
  assert.equal(get("rc").check(c).ok, false);
  assert.equal(get("rc").check(setValue(c, "p2", 1000)).ok, true);
});

test("digitální úkoly: AND a XOR bez XOR hradla", () => {
  const and = buildCircuit(
    [["input", 3, 4, 0], ["input", 3, 12, 0], ["led", 22, 8], ["and", 10, 6]],
    [[0, 0, 3, 0], [1, 0, 3, 1], [3, 2, 2, 0]],
  );
  assert.equal(get("and").check(and).ok, true);
  assert.equal(get("xor").check(and).ok, false);
  // XOR = (A OR B) AND NAND(A, B)
  const xor = buildCircuit(
    [["input", 2, 2, 0], ["input", 2, 12, 0], ["led", 28, 8], ["or", 8, 3], ["nand", 8, 11], ["and", 18, 7]],
    [[0, 0, 3, 0], [1, 0, 3, 1], [0, 0, 4, 0], [1, 0, 4, 1], [3, 2, 5, 0], [4, 2, 5, 1], [5, 2, 2, 0]],
  );
  assert.equal(get("xor").check(xor).ok, true);
  const cheat = buildCircuit([["input", 2, 2, 0], ["input", 2, 12, 0], ["led", 20, 8], ["xor", 8, 6]], [[0, 0, 3, 0], [1, 0, 3, 1], [3, 2, 2, 0]]);
  assert.equal(get("xor").check(cheat).ok, false);
});
