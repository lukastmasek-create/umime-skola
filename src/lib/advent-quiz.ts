// Odpovědi v adventním kvízu o českých Vánocích. Kvíz nic neodemyká a nepřidává body, takže server
// odpovědi neukládá: jsou jen v localStorage tohoto zařízení, po jednom záznamu na rok.
import { ADVENT_DOORS } from "@/lib/advent";

export const ADVENT_QUIZ_OPTIONS = 3;
export const adventQuizKey = (year: number) => `umime:advent-quiz:${year}`;

// Číslo okénka -> index vybrané odpovědi (0 až 2).
export type QuizAnswers = Record<number, number>;

export const isQuizChoice = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value < ADVENT_QUIZ_OPTIONS;

// Z uloženého JSON vybere jen platné dvojice; poškozený nebo cizí obsah dá prázdný objekt.
export function parseQuizAnswers(raw: string | null): QuizAnswers {
  if (!raw) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const answers: QuizAnswers = {};
  for (const [key, choice] of Object.entries(value)) {
    if (!/^\d{1,2}$/.test(key)) continue;
    const day = Number(key);
    if (day >= 1 && day <= ADVENT_DOORS && isQuizChoice(choice)) answers[day] = choice;
  }
  return answers;
}

export function readQuizAnswer(year: number, day: number): number | null {
  try {
    return parseQuizAnswers(localStorage.getItem(adventQuizKey(year)))[day] ?? null;
  } catch {
    return null;
  }
}

// Když je úložiště zavřené nebo plné, kvíz funguje dál, jen se odpověď po zavření okna nepamatuje.
export function saveQuizAnswer(year: number, day: number, choice: number): void {
  if (!Number.isInteger(day) || day < 1 || day > ADVENT_DOORS || !isQuizChoice(choice)) return;
  try {
    const key = adventQuizKey(year);
    const answers = parseQuizAnswers(localStorage.getItem(key));
    answers[day] = choice;
    localStorage.setItem(key, JSON.stringify(answers));
  } catch {
    /* bez úložiště se odpověď jen nezapamatuje */
  }
}
