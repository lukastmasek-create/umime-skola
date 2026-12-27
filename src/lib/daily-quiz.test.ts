import test from "node:test";
import assert from "node:assert/strict";
import { dailyQuizMsToReset, pointsFor, summarize } from "./daily-quiz.ts";

test("body rostou se sérií a obtížností", () => {
  assert.equal(pointsFor(3, 1, false), 3);
  assert.equal(pointsFor(3, 2, false), 4);
  assert.equal(pointsFor(5, 9, false), 9);
  assert.equal(pointsFor(2, 1, true), 3);
});

test("série se přeruší špatnou odpovědí a bezchybné kolo dává bonus", () => {
  const cfg = { subject: null, difficulty: 1, timed: false };
  const mixed = summarize([{ correct: true }, { correct: true }, { correct: false }, { correct: true }], cfg);
  assert.deepEqual([mixed.score, mixed.streak, mixed.best, mixed.points], [3, 1, 2, 1 + 2 + 1]);
  const all = summarize(Array.from({ length: 10 }, () => ({ correct: true })), cfg);
  assert.equal(all.flawless, true);
  assert.equal(all.points, 1 + 2 + 3 + 4 + 5 * 6 + 10);
});

test("the quiz resets at midnight UTC, including on daylight-saving transition dates", () => {
  assert.equal(dailyQuizMsToReset(Date.parse("2026-03-29T22:00:00Z")), 7_200_000);
  assert.equal(dailyQuizMsToReset(Date.parse("2026-12-03T23:59:59.999Z")), 1);
  assert.equal(dailyQuizMsToReset(Date.parse("2026-12-04T00:00:00Z")), 86_400_000);
});

test("a failed optional board read does not invalidate setup or a committed result", async () => {
  const { optionalDailyQuizBoard } = await import("./daily-quiz-board");
  const unavailable = { $transaction: async () => { throw Error("offline"); } };
  for (const id of [null, "fictional"]) {
    assert.deepEqual(await optionalDailyQuizBoard(unavailable as never, "2026-10-25", id),
      { top: [], players: null, rank: null, boardUnavailable: true });
  }
  assert.equal(dailyQuizMsToReset(Date.parse("2026-10-25T23:59:59Z")), 1000);
});
