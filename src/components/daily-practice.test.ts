import test from "node:test";
import assert from "node:assert/strict";
import { forPractice, practiceItem } from "./daily-practice";

const q = { prompt: "1/2 = ?", options: ["1/4", "2/4", "3/4", "4/4"] };

test("only missed answers with an actual, valid server key can enter practice", () => {
  assert.equal(practiceItem(q, { correct: true, correctIndex: 1 }), null);
  for (const correctIndex of [-1, 4, NaN, 0.1]) assert.equal(practiceItem(q, { correct: false, correctIndex }), null);
  for (const options of [[], ["A"], ["A", "A "], ["A", " "], ["A", "B", "C", "D", "E"]]) {
    assert.equal(practiceItem({ ...q, options }, { correct: false, correctIndex: 0 }), null);
  }
  assert.deepEqual(practiceItem(q, { correct: false, correctIndex: 1, explanation: null }), { ...q, correct: 1, explanation: "" });
});

test("rotated practice choices preserve the official answer and never change source options", () => {
  const saved = structuredClone(q);
  for (const count of [2,3,4]) {
    const options = q.options.slice(0, count);
    for (let index = 0; index < count; index++) {
      const item = practiceItem({ ...q, options }, { correct: false, correctIndex: index, explanation: " Why " });
      assert.ok(item);
      for (let turn = 0; turn < 10; turn++) {
        const shown = forPractice(item, turn);
        assert.equal(shown.explanation, "Why");
        assert.notEqual(shown.correct, index);
        assert.equal(shown.options[shown.correct], options[index]);
        assert.deepEqual([...shown.options].sort(), [...options].sort());
        assert.deepEqual(item.options, options);
      }
    }
  }
  assert.deepEqual(q, saved);
});
