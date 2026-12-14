import test from "node:test";
import assert from "node:assert/strict";
import { checkPractice, dealPractice, practicePool } from "./classic-practice";
import { ACTIVE_GAMES } from "./games";
import type { GameQuestion } from "@/i18n/game";

const q: GameQuestion = {
  id: "x", prompt: "2 + 5", options: ["3", "7", "8", "9"], correctIndex: 1, explanation: "2 + 5 = 7",
};

test("a missed question appears once, even after a later correct answer; no guessing unknown IDs", () => {
  const miss = { id: "x", correct: false };
  const pool = practicePool("pravda", [q, { ...q, id: "y" }], [miss, miss, { ...miss, correct: true }, { id: "z", correct: false }]);
  assert.ok(pool.targeted);
  assert.deepEqual(pool.items.map((item) => item.question.id), ["x"]);
  const [card] = dealPractice(pool.items);
  assert.equal(checkPractice(card, [], ""), null);
  assert.equal(checkPractice(card, [card.choices.indexOf("7")], "")?.ok, true);
  assert.equal(checkPractice(card, [card.choices.indexOf("8")], "")?.answer, "7");
});

test("id-less private pairs and words require an answer, not three placeholder distractors", () => {
  for (const game of ["spojovani", "krizovka"]) {
    const pool = practicePool(game, [{ ...q, id: undefined, options: ["Sůl", "–", "–", "–"], correctIndex: 0 }], []);
    assert.equal(pool.targeted, false);
    const [card] = dealPractice(pool.items);
    assert.deepEqual(card.choices, []);
    assert.equal(checkPractice(card, [], "   "), null);
    assert.equal(checkPractice(card, [], "Sůl".normalize("NFD"))?.ok, true);
    assert.equal(checkPractice(card, [], "Cukr")?.ok, false);
  }
});

test("ordering uses the whole shuffled sequence, never the first option as a solution", () => {
  const source: GameQuestion = { ...q, id: undefined, options: ["jaro", "léto", "podzim", "zima"] };
  const pool = practicePool("razeni", [source], []);
  const [card] = dealPractice(pool.items);
  assert.notDeepEqual(card.choices, source.options);
  const picks = source.options.map((s) => card.choices.indexOf(s));
  assert.equal(checkPractice(card, picks.slice(0, 2), ""), null);
  assert.equal(checkPractice(card, [0, 0, 1, 2], ""), null);
  assert.equal(checkPractice(card, picks, "")?.ok, true);
  assert.equal(checkPractice(card, picks.reverse(), "")?.ok, false);
});

test("every active classic mode can offer an ungraded sample; invalid answers are omitted", () => {
  for (const game of ACTIVE_GAMES.filter((g) => g.kind === "classic")) {
    const pool = practicePool(game.slug, [q, { ...q, id: "y", options: ["A", "A", "A", "A"] }], []);
    assert.equal(pool.items.length, 1);
    assert.equal(pool.targeted, false);
  }
  assert.equal(practicePool("blesk", [{ ...q, correctIndex: 4 }], []).items.length, 0);
});
