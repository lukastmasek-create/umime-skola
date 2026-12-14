import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_SETTINGS, MODES, quizPoints, STREAK_PENALTY } from "../../lib/live/logic";
import { chestResult, needsChest, play, remaining, ROUNDS, sample, SAMPLE_SECONDS, startPractice, type Practice } from "./mode-practice";

function answer(s: Practice, right: boolean) {
  const q = sample(s);
  return play(s, { kind: "answer", value: right ? q.answer : q.options.find(n => n !== q.answer)! });
}
const next = (s: Practice) => play(s, { kind: "next" });

test("all six trials have unambiguous fractions and shuffled answer positions", () => {
  for (const mode of MODES) {
    const positions = new Set<number>();
    for (let replay = 0; replay < 20; replay++) {
      let state = startPractice(mode, replay);
      const questions = new Set<string>();
      for (let turn = 0; turn < ROUNDS; turn++) {
        const q = sample(state);
        questions.add(q.n + "/" + q.d);
        positions.add(q.options.indexOf(q.answer));
        assert.deepEqual(q.options.filter(n => n * q.d === q.n * q.denominator), [q.answer]);
        assert.equal(new Set(q.options).size, 3);
        assert.equal(next(state), state);
        const correct = answer(state, true);
        assert.equal(answer(correct, false), correct);
        assert.equal(correct.hits, turn + 1);
        state = next(mode === "GOLD" ? play(correct, { kind: "chest", index: turn }) : correct);
      }
      assert.equal(questions.size, ROUNDS);
      assert.deepEqual(state, startPractice(mode, replay + 1));
    }
    assert.equal(positions.size, 3);
  }
});

test("shared modes use real quiz scoring at the stated sample time; wrong answers consume lives", () => {
  for (const mode of ["QUIZ", "TEAMS", "SURVIVAL"] as const) {
    const first = answer(startPractice(mode), true);
    assert.equal(first.points, quizPoints(true, SAMPLE_SECONDS * 1000, DEFAULT_SETTINGS.seconds, 0));
    const second = answer(next(first), true);
    assert.equal(second.points, first.points + quizPoints(true, SAMPLE_SECONDS * 1000, DEFAULT_SETTINGS.seconds, 1));
    const third = answer(next(second), false);
    assert.equal(third.points, second.points);
    assert.equal(remaining(third), DEFAULT_SETTINGS.lives - 1);
  }
  let survival = startPractice("SURVIVAL");
  for (let i = 0; i < ROUNDS; i++) survival = answer(i ? next(survival) : survival, false);
  assert.equal(remaining(survival), 0);
});

test("race advances only on a correct answer; streak breaks, loses 50 and never goes negative", () => {
  const race = answer(startPractice("RACE"), false);
  assert.equal(race.hits, 0);
  assert.equal(answer(next(race), true).hits, 1);
  const streak = startPractice("STREAK");
  assert.equal(answer(streak, false).points, 0);
  const second = answer(next(answer(streak, true)), true);
  assert.equal(second.points, 300);
  const third = answer(next(second), false);
  assert.equal(third.points, 300 - STREAK_PENALTY);
  assert.equal(third.streak, 0);
});

test("only one chest per correct GOLD answer; no synthetic opponents or negative gold", () => {
  const outcomes = new Set<string>();
  for (let i = 0; i < 30; i++) {
    const s = startPractice("GOLD", i);
    const wrong = answer(s, false);
    assert.equal(needsChest(wrong), false);
    assert.equal(play(wrong, { kind: "chest", index: 0 }), wrong);
    const right = answer(s, true);
    assert.ok(needsChest(right));
    assert.equal(next(right), right);
    assert.equal(play(right, { kind: "chest", index: 3 }), right);
    for (const index of [0,1,2]) {
      const after = play(right, { kind: "chest", index });
      const result = chestResult(after, index)!;
      outcomes.add(result.kind);
      assert.equal(play(after, { kind: "chest", index }), after);
      assert.equal(after.gold, result.delta);
      if (result.kind !== "gold") assert.equal(after.gold, 0);
    }
  }
  assert.equal(outcomes.size, 3);
});
