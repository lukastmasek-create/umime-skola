import test from "node:test";
import assert from "node:assert/strict";
import { pairKey, validChoice, validTestQuestion } from "./question-shape";
import { normalizeAnswer, toPairs, toStatements } from "./classic-games";
import { canPlay } from "./game-fit";
import type { GameQuestion } from "@/i18n/game";

function question(answer: string): GameQuestion {
  return { prompt: "Výsledek " + answer, options: [answer, "0", "1", "3"], correctIndex: 0, explanation: "" };
}

test("equivalent answers cannot compete in randomized rounds", () => {
  const pool = ["2/4", "4/8", "11/22", "0,5", "1/3", "2/5", "9/10"].map(question);
  for (let i = 0; i < 100; i++) {
    const pairs = toPairs(pool, 6);
    assert.equal(pairs.length, 4);
    assert.equal(new Set(pairs.map(p => pairKey(p.answer))).size, 4);
  }
  assert.equal(canPlay("spojovani", pool, 1), true);
  assert.equal(canPlay("spojovani", pool.slice(1, -1), 1), false);
  assert.equal(pairKey("−2 / 4"), pairKey("-0.50"));
  assert.notEqual(pairKey("1/0"), pairKey("0"));
});

test("comparison cards retain the original comparison group", () => {
  const q = { ...question("4/5"), options: ["4/5", "3/4", "7/9", "2/3"] as GameQuestion["options"], prompt: "Který z nabízených zlomků je největší?" };
  for (const text of [toPairs([q], 1)[0].prompt, toStatements([q], 1)[0].question]) {
    assert.ok(text.includes(q.options.join(" · ")));
  }
});

test("reject malformed choices and unreachable gaps", () => {
  const q = question("4/5");
  assert.ok(validChoice(q));
  assert.ok(!validChoice({ ...q, correctIndex: 4 }));
  assert.ok(!validChoice({ ...q, options: ["a", " a", "b", "c"] }));
  assert.ok(!validTestQuestion({ ...q, answers: ["x"] }));
  assert.ok(validTestQuestion({ ...q, prompt: "___", answers: ["x"] }));
});

test("fill answers preserve spelling, place value and the requested form", () => {
  assert.notEqual(normalizeAnswer("1,2"), normalizeAnswer("12"));
  assert.equal(normalizeAnswer("−1,2"), normalizeAnswer("-1.2"));
  assert.equal(normalizeAnswer("1 / 2"), normalizeAnswer("1/2"));
  assert.notEqual(normalizeAnswer("2/4"), normalizeAnswer("1/2"));
  assert.notEqual(normalizeAnswer("být"), normalizeAnswer("byt"));
  const pool = ["a", "b", "c", "a".repeat(27)].map(question);
  assert.equal(canPlay("doplnovani", pool, 2), true);
  assert.equal(canPlay("doplnovani", pool, 3), false);
});
