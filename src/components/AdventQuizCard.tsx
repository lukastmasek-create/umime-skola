"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { fillAdvent, getAdventText } from "@/i18n/advent";
import { adventQuiz } from "@/i18n/advent-quiz";
import { readQuizAnswer, saveQuizAnswer } from "@/lib/advent-quiz";

const KEYS = ["A", "B", "C"] as const;

// Otázka o českých Vánocích v okně s dárkem. Odpovědět jde jednou za okénko; po odpovědi (správné i špatné) se ukáže
// správná volba a vysvětlení. Odpověď se pamatuje na tomto zařízení, takže u otevřeného okénka zůstane vidět.
export function AdventQuizCard({ locale, day, year,onAnswer }: { locale: Locale; day: number; year: number; onAnswer?:(correct:boolean)=>void }) {
  const t = getAdventText(locale);
  const quiz = adventQuiz(day);
  const [choice, setChoice] = useState<number | null>(() => readQuizAnswer(year, day));
  if (!quiz) return null;

  const answered = choice !== null;
  const correct = choice === quiz.answer;

  function pick(index: number) {
    if (choice !== null) return;
    setChoice(index);
    saveQuizAnswer(year, day, index);
    onAnswer?.(index===quiz?.answer);
  }

  return (
    <section className="advent-quiz" aria-labelledby="advent-quiz-question">
      <p className="advent-quiz-tag">{t.quizTag}</p>
      <p id="advent-quiz-question" className="advent-quiz-q">
        {quiz.question[locale]}
      </p>
      <div className="advent-quiz-options" role="group" aria-labelledby="advent-quiz-question">
        {quiz.options.map((option, index) => {
          const isAnswer = index === quiz.answer;
          const isChosen = index === choice;
          const state = !answered ? "" : isAnswer ? "is-right" : isChosen ? "is-wrong" : "is-dim";
          const mark = answered ? [isAnswer ? t.quizCorrectMark : "", isChosen ? t.quizYourMark : ""].filter(Boolean).join(", ") : "";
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
              <span>
                {option[locale]}
                {mark && <span className="advent-quiz-mark"> ({mark})</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className="advent-quiz-result" aria-live="polite">
        {answered && (
          <>
            <p tabIndex={-1} className={`advent-quiz-verdict ${correct ? "is-right" : "is-wrong"}`}>
              {correct ? t.quizRight : `${t.quizWrong} ${fillAdvent(t.quizAnswerWas, { i: quiz.options[quiz.answer][locale] })}`}
            </p>
            <p className="advent-quiz-why">{quiz.why[locale]}</p>
          </>
        )}
      </div>
    </section>
  );
}
