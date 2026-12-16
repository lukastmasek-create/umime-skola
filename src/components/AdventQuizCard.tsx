"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { fillAdvent, getAdventText } from "@/i18n/advent";
import { adventQuiz } from "@/i18n/advent-quiz";
import { readQuizAnswer, saveQuizAnswer } from "@/lib/advent-quiz";

const KEYS = ["A", "B", "C"] as const;

// Dnešní odpověď zůstává na zařízení. Starší dny jsou opakovatelné a historii nepřepisují.
export function AdventQuizCard({ locale, day, year, practice, onAnswer }: {
  locale: Locale;
  day: number;
  year: number;
  practice: boolean;
  onAnswer?: (correct: boolean) => void;
}) {
  const t = getAdventText(locale);
  const quiz = adventQuiz(day);
  const [choice, setChoice] = useState<number | null>(() => practice ? null : readQuizAnswer(year, day));
  if (!quiz) return null;

  const answered = choice !== null;
  const correct = choice === quiz.answer;

  function pick(index: number) {
    if (choice !== null) return;
    setChoice(index);
    if (!practice) saveQuizAnswer(year, day, index);
    onAnswer?.(index === quiz?.answer);
  }

  return (
    <section className="advent-quiz" aria-labelledby="advent-quiz-question">
      <p className="advent-quiz-tag">{t.quizTag} <span>· {quiz.subject[locale]}</span></p>
      <p id="advent-quiz-question" className="advent-quiz-q">
        {quiz.question[locale]}
      </p>
      <div className="advent-quiz-options" role="group" aria-labelledby="advent-quiz-question">
        {quiz.options.map((option, index) => {
          const revealAnswer = answered && index === quiz.answer;
          const isChosen = index === choice;
          const state = revealAnswer ? "is-right" : isChosen ? "is-wrong" : answered ? "is-dim" : "";
          const mark = revealAnswer
            ? (isChosen ? t.quizRight : t.quizCorrectMark)
            : isChosen ? t.quizYourMark : null;
          return (
            <button
              key={index}
              type="button"
              className={`advent-quiz-option${state ? ` ${state}` : ""}`}
              aria-disabled={answered || undefined}
              onClick={() => pick(index)}
            >
              <b className="advent-quiz-key" aria-hidden="true">
                {KEYS[index]}
              </b>
              <span className="advent-quiz-copy">
                <span>{option[locale]}</span>
                {mark && <span className="advent-quiz-mark">{mark}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className="advent-quiz-result" aria-live="polite" aria-atomic="true">
        {answered && (
          <div tabIndex={-1} className="advent-quiz-verdict">
            <p className="sr-only">
              {correct ? t.quizRight : `${t.quizWrong} ${fillAdvent(t.quizAnswerWas, { i: quiz.options[quiz.answer][locale] })}`}
            </p>
            <p className="advent-quiz-why"><strong>{t.fact}</strong> {quiz.why[locale]}</p>
          </div>
        )}
      </div>
    </section>
  );
}
