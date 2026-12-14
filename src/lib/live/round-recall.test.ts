import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SETTINGS, LIMITS } from "./logic";
import { fromReceipt, fromReveal, recallCards, type RecallCard } from "./round-recall";
import type { LiveMode, LiveView } from "./types";

function room(mode: LiveMode): LiveView {
  return {
    mode, role: "player", status: "QUESTION", pin: "123456", serverNow: 1, title: "Test", total: 3,
    settings: DEFAULT_SETTINGS, endsAt: null, counts: { players: 2, answered: 1 }, leaderboard: [],
    // Even an accidentally over-inclusive early poll doesn't authorize a reveal.
    question: { index: 1, prompt: "2 + 2", options: ["3", "4"], correctIndex: 1, explanation: "2 pairs", startedAt: 0, seconds: 20 },
    me: {
      id: "p", name: "Player", rank: 1, score: 55, gold: 34, progress: 0, streak: 3,
      answeredCurrent: true, choice: 0, correct: false, lastPoints: 0, chests: 0,
    },
  };
}

const receipt = { ok: true, correct: false, correctIndex: 1, explanation: "2 pairs", points: 30, chests: 3 } as const;
const missed: RecallCard = { prompt: "2 + 2", options: ["3", "4"], correct: 1, choice: 0, explanation: "2 pairs" };

for (const mode of ["QUIZ", "TEAMS", "SURVIVAL"] as const) {
  test(mode + ": only the server reveal authorizes recall, never a submission or timeout", () => {
    const view = room(mode);
    assert.equal(fromReceipt(view, 0, receipt), null);
    for (const status of ["LOBBY", "QUESTION", "ENDED"] as const) assert.equal(fromReveal({ ...view, status }), null);
    view.status = "REVEAL";
    assert.deepEqual(fromReveal(view), missed);
    assert.equal(fromReveal({ ...view, role: "host" }), null);
    assert.equal(fromReveal({ ...view, me: undefined }), null);
    assert.equal(fromReveal({ ...view, question: null }), null);
    assert.equal(fromReveal({ ...view, question: { ...view.question!, correctIndex: undefined } }), null);
    assert.deepEqual(fromReveal({ ...view, me: { ...view.me!, choice: null } }), { ...missed, choice: null });
  });
}

for (const mode of ["RACE", "GOLD", "STREAK"] as const) {
  test(mode + ": receipt matches submitted snapshot, discards rewards and rejects incomplete or inconsistent results", () => {
    const view = room(mode);
    assert.equal(fromReveal({ ...view, status: "REVEAL" }), null);
    assert.equal(fromReceipt(view, 0, { ok: true }), null);
    assert.equal(fromReceipt(view, 1, receipt), null);
    assert.equal(fromReceipt(view, -1, receipt), null);
    assert.equal(fromReceipt(view, 0, { ...receipt, correctIndex: 2 }), null);
    assert.equal(fromReceipt({ ...view, status: "ENDED" }, 0, receipt), null);
    assert.equal(fromReceipt({ ...view, role: "host" }, 0, receipt), null);
    const card = fromReceipt(view, 0, receipt);
    view.question!.options[1] = "later question";
    assert.deepEqual(card, missed);
  });
}

test("repeated polls and replayed prompts retain the first miss and surface it before solved items", () => {
  const solved = { ...missed, choice: 1 };
  const initial = [solved, { ...solved, prompt: "1 + 3" }];
  const deck = recallCards(initial, missed);
  assert.deepEqual(deck, [missed, initial[1]]);
  assert.equal(recallCards(deck, { ...missed, options: [...missed.options] }), deck);
  assert.equal(recallCards(deck, solved), deck);
  assert.equal(initial[0].choice, 1);
  assert.equal(recallCards(deck, { ...missed, options: ["2", "4"] }).length, 3);
});

test("deck never exceeds the room question limit and makes room for a new miss", () => {
  const deck = Array.from({ length: LIMITS.questions[1] }, (_, i) => ({ ...missed, prompt: String(i), choice: 1 }));
  const next = recallCards(deck, missed);
  assert.equal(next.length, LIMITS.questions[1]);
  assert.equal(next[0], missed);
});
