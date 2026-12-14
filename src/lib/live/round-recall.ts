import { isSyncMode, LIMITS } from "./logic";
import type { AnswerResult, LiveView } from "./types";

// Only the material the player has already seen. No name, token, room storage,
// leaderboard, score or posting callback belongs in this local notebook.
export type RecallCard = {
  prompt: string;
  options: string[];
  choice: number | null;
  correct: number;
  explanation?: string;
};

function validIndex(n: unknown, length: number): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n < length;
}

function card(
  question: NonNullable<LiveView["question"]>, choice: number | null,
  correct: number | undefined, explanation: string | undefined,
): RecallCard | null {
  const { prompt, options } = question;
  if (!validIndex(correct, options.length) || (choice !== null && !validIndex(choice, options.length))) return null;
  return { prompt, options: [...options], choice, correct, explanation };
}

// Never infer the reveal from elapsed time, other players' answers or a score.
export function fromReveal(view: LiveView): RecallCard | null {
  const { question, me } = view;
  if (view.role !== "player" || !me || !question || !isSyncMode(view.mode) || view.status !== "REVEAL") return null;
  return card(question, me.choice, question.correctIndex, question.explanation);
}

// In individual modes polling can move to the next prompt before the answer
// comes back. Always match the server receipt to the snapshot submitted.
export function fromReceipt(view: LiveView, choice: number, result: AnswerResult): RecallCard | null {
  if (view.role !== "player" || !view.me || !view.question || isSyncMode(view.mode) || view.status !== "QUESTION") return null;
  if (result.ok !== true || result.correct !== (choice === result.correctIndex)) return null;
  return card(view.question, choice, result.correctIndex, result.explanation);
}

export function recallCards(deck: RecallCard[], item: RecallCard): RecallCard[] {
  // Both polling and the loops in self-paced games repeat questions.
  // Show each once, keeping the original mistake for comparison.
  const same = deck.find((c) => c.prompt === item.prompt && c.correct === item.correct &&
    c.options.length === item.options.length && c.options.every((text, i) => text === item.options[i]));
  if (same && (same.choice !== same.correct || item.choice === item.correct)) return deck;
  const rest = same ? deck.filter((c) => c !== same) : deck;
  const next = item.choice === item.correct ? [...rest, item] : [item, ...rest];
  return next.slice(0, LIMITS.questions[1]);
}
