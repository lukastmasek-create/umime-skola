"use client";

import { useId, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { getAnswerFeedbackText, pickPhrase } from "@/i18n/answer-feedback";
import { tr8, type Locale } from "@/i18n/config";
import { getTestText } from "@/i18n/test";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";

const retry = tr8("Zkusit znovu", "Try again", "Erneut versuchen", "Ещё раз", "Спробувати ще раз", "もう一度", "Volver a intentar", "Réessayer");

type Sample = { hint?: string | null; prompt: string; options: string[]; correctIndex: number; explanation: string };
type Choice = { index: number; attempt: number; x: number; y: number };

const noop = () => () => {};

export function CourseSampleQuestion({
  sample, locale, showSolution, hideSolution,
}: {
  sample: Sample;
  locale: Locale;
  showSolution: string;
  hideSolution: string;
}) {
  const interactive = useSyncExternalStore(noop, () => true, () => false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const {cue,emit}=useCompanionController();
  const promptId = useId();
  const solutionId = useId();
  const t = getAnswerFeedbackText(locale);
  const correct = sample.options[sample.correctIndex];
  const why = sample.explanation.trim();
  const outcome = choice && (choice.index === sample.correctIndex ? "correct" : "wrong");
  const verdict = outcome && pickPhrase(outcome === "correct" ? t.cheers : t.almost, sample.prompt);

  function pick(index: number, event: MouseEvent<HTMLButtonElement>) {
    let x = 50;
    let y = 50;
    if (event.detail > 0) {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      x = 100 * (event.clientX - left) / Math.max(width, 1);
      y = 100 * (event.clientY - top) / Math.max(height, 1);
    }
    setChoice((previous) => ({ index, attempt: (previous?.attempt ?? 0) + 1, x, y }));
    emit(index===sample.correctIndex?"correct":"incorrect");
  }

  return (
    <div className="sw-sample-body">
      <div className="companion-inline-slot"><CourseCompanion cue={cue} locale={locale}/></div>
      <p id={promptId}><strong>{sample.prompt}</strong></p>
      {sample.hint?.trim() && (
        <details className="course-disclosure">
          <summary className="cursor-pointer py-3">{getTestText(locale).hint}</summary>
          <p>{sample.hint}</p>
        </details>
      )}
      <ol aria-labelledby={promptId}>
        {sample.options.map((option, index) => {
          const picked = choice?.index === index ? choice : null;
          const result = choice && index === sample.correctIndex ? "correct" : picked ? "wrong" : undefined;
          return (
            <li key={index}>
              <button
                type="button"
                className="sw-sample-option"
                disabled={!interactive}
                aria-pressed={!!picked}
                aria-controls={choice ? solutionId : undefined}
                data-result={result}
                onClick={(event) => pick(index, event)}
              >
                <span>{option}</span>
                <span className="sw-sample-mark" aria-hidden="true">{result ? (result === "correct" ? "✓" : "×") : ""}</span>
                {picked && (
                  <span
                    key={picked.attempt}
                    className="sw-sample-ripple"
                    aria-hidden="true"
                    style={{ "--sample-x": `${picked.x}%`, "--sample-y": `${picked.y}%` } as CSSProperties}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      {choice && (
        <button type="button" className="course-action" onClick={event => {
          event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(".sw-sample-option")?.focus();
          setChoice(null);
        }}>{retry[locale]}</button>
      )}
      <p className="sr-only" role="status">
        {choice && <span key={choice.attempt}>{verdict} {t.rightAnswer}: {correct}</span>}
      </p>
      {choice && (
        <details key={choice.attempt} id={solutionId} open className="sw-sample-solution course-disclosure mt-4" data-result={outcome || undefined}>
          <summary>
            <span className="sw-solution-show">{showSolution}</span>
            <span className="sw-solution-hide">{hideSolution}</span>
          </summary>
          <div className="sw-sample-feedback">
            {verdict && <p className="sw-sample-verdict"><strong>{verdict}</strong></p>}
            <p><strong>{t.rightAnswer}:</strong> {correct}</p>
            {why && (
              <div className="sw-sample-why">
                <p><strong>{t.why}</strong></p>
                <p>{why}</p>
              </div>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
