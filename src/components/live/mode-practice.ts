import {
  applyChest, chestOptions, DEFAULT_SETTINGS, isSyncMode, LIMITS, livesLeft,
  questionOrder, quizPoints, seededRandom, STREAK_PENALTY, streakPoints,
} from "../../lib/live/logic";
import type { LiveMode } from "../../lib/live/types";

// A self-contained, untimed example. The shortest legal race is three steps.
export const ROUNDS = LIMITS.raceTarget[0];
export const SAMPLE_SECONDS = DEFAULT_SETTINGS.seconds / 2;
const fractions = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]];

export function startPractice(mode: LiveMode, replay = 0) {
  return {
    mode, replay, turn: 0, hits: 0, streak: 0, points: 0, gold: 0, goldBefore: 0,
    picked: null as number | null, opened: null as number | null,
  };
}

export type Practice = ReturnType<typeof startPractice>;

export function sample(s: Practice) {
  const seed = `${s.mode}:${s.replay}`;
  const order = questionOrder(fractions.length, seed);
  const [n, d] = fractions[order[s.turn]];
  const factor = s.turn === 1 ? 3 : 2;
  const numerators = [n * factor, n * factor - 1, n * factor + 1];
  const options = questionOrder(numerators.length, seed + ":" + s.turn).map((i) => numerators[i]);
  return { n, d, denominator: d * factor, answer: n * factor, options };
}

export function remaining(s: Practice) {
  return livesLeft(DEFAULT_SETTINGS.lives, s.turn + Number(s.picked !== null) - s.hits);
}

export function needsChest(s: Practice) {
  return s.mode === "GOLD" && s.picked === sample(s).answer && s.opened === null;
}

// Same distribution as the room, seeded locally for repeatable examples.
// A solo preview has no other player to take gold from.
export function chestResult(s: Practice, index: number) {
  const chests = chestOptions(seededRandom(`trial:${s.replay}:${s.turn}`));
  const outcome = chests[index];
  if (!outcome) return null;
  const previous = s.opened === null ? s.gold : s.goldBefore;
  return { kind: outcome.kind, delta: applyChest(outcome, previous, null).me };
}

export type Input = { kind: "answer"; value: number } | { kind: "chest"; index: number } | { kind: "next" };

export function play(s: Practice, event: Input): Practice {
  if (event.kind === "answer") {
    const { answer, options } = sample(s);
    if (s.picked !== null || !options.includes(event.value)) return s;
    const correct = event.value === answer;
    let points = s.points;
    if (isSyncMode(s.mode)) {
      points += quizPoints(correct, SAMPLE_SECONDS * 1000, DEFAULT_SETTINGS.seconds, s.streak);
    } else if (s.mode === "STREAK") {
      points = correct ? points + streakPoints(s.streak) : Math.max(0, points - STREAK_PENALTY);
    } else if (correct) points += 100;
    return {
      ...s, picked: event.value, points, hits: s.hits + Number(correct),
      streak: correct ? s.streak + 1 : 0,
    };
  }
  if (event.kind === "chest") {
    if (!needsChest(s)) return s;
    const result = chestResult(s, event.index);
    return result ? { ...s, opened: event.index, goldBefore: s.gold, gold: s.gold + result.delta } : s;
  }
  if (s.picked === null || needsChest(s)) return s;
  return s.turn === ROUNDS - 1
    ? startPractice(s.mode, s.replay + 1)
    : { ...s, turn: s.turn + 1, picked: null, opened: null };
}
