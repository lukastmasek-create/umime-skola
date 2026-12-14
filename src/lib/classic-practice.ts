import type { GameQuestion } from "@/i18n/game";
import { shuffle } from "./classic-games";

export type PracticeItem = { kind: "choice" | "order" | "recall"; question: GameQuestion };
export type PracticeCard = PracticeItem & { choices: string[] };

const normalized = (s: string) => s.normalize("NFC").trim().replace(/\s+/gu, " ");

// Set pairs and words are padded with three en dashes by poolFor, not
// multiple choice distractors. Ordering uses the entire authored list.
function classify(game: string, q: GameQuestion): PracticeItem | null {
  const values = q.options.map(normalized);
  if (!q.prompt.trim() || values.some((text) => !text) || values.length < 2) return null;
  if (game === "razeni") return new Set(values).size === values.length ? { kind: "order", question: q } : null;
  if (!Number.isInteger(q.correctIndex) || !values[q.correctIndex]) return null;
  if ((game === "spojovani" || game === "krizovka") && q.correctIndex === 0 && values.slice(1).every((v) => v === "–")) {
    return values[0] !== "–" ? { kind: "recall", question: q } : null;
  }
  return new Set(values).size === values.length ? { kind: "choice", question: q } : null;
}

export function practicePool(game: string, questions: GameQuestion[], results: { id: string; correct: boolean }[]) {
  const missedIds = new Set(results.filter((result) => !result.correct).map((result) => result.id));
  const seen = new Set<string>();
  const all: PracticeItem[] = [];
  const missed: PracticeItem[] = [];
  for (const q of questions) {
    if (q.id && seen.has(q.id)) continue;
    const item = classify(game, q);
    if (!item) continue;
    if (q.id) seen.add(q.id);
    all.push(item);
    if (q.id && missedIds.has(q.id)) missed.push(item);
  }
  // Some modes don't record errors by question, and private sets have no
  // question IDs. Offer a sample rather than guessing which items were missed.
  return missed.length ? { items: missed, targeted: true } : { items: all, targeted: false };
}

export function dealPractice(items: PracticeItem[], count = items.length): PracticeCard[] {
  return shuffle(items).slice(0, count).map((item) => {
    const choices = item.kind === "recall" ? [] : shuffle(item.question.options);
    if (item.kind === "order" && choices.every((v, i) => v === item.question.options[i])) choices.reverse();
    return { kind: item.kind, question: item.question, choices };
  });
}

// Never infer a score from a half-finished answer. Only the local dialog
// calls this, and only on an explicit check.
export function checkPractice(card: PracticeCard, picks: number[], typed: string) {
  const { question, kind, choices } = card;
  const given = picks.map((i) => choices[i]);
  if (kind === "order") {
    if (given.length !== choices.length || new Set(given).size !== choices.length || given.some((v) => !v)) return null;
    return {
      ok: given.every((text, i) => text === question.options[i]),
      yours: given.join(" → "),
      answer: question.options.join(" → "),
    };
  }
  if (kind === "choice" && given.length !== 1) return null;
  const yours = kind === "recall" ? typed.trim() : given[0];
  if (!yours) return null;
  const answer = question.options[question.correctIndex];
  return { ok: normalized(yours) === normalized(answer), yours, answer };
}
