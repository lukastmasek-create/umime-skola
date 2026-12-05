"use client";

import { useId, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { getAnswerFeedbackText, pickPhrase } from "@/i18n/answer-feedback";
import type { Locale } from "@/i18n/config";
import { tiltLeave, tiltMove } from "@/components/cardTilt";

type Sample = { prompt: string; options: string[]; correctIndex: number; explanation: string };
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
  const promptId = useId();
  const solutionId = useId();
  const solution = useRef<HTMLDetailsElement>(null);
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
    if (solution.current) solution.current.open = true;
  }

  return (
    <div className="sw-sample-body">
      <p id={promptId}><strong>{sample.prompt}</strong></p>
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
                aria-controls={solutionId}
                data-result={result}
                onClick={(event) => pick(index, event)}
                onPointerMove={tiltMove}
                onPointerLeave={tiltLeave}
                onPointerCancel={tiltLeave}
              >
                <span>{option}</span>
                {result && <span className="sw-sample-mark" aria-hidden="true">{result === "correct" ? "✓" : "×"}</span>}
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
      <p className="sr-only" role="status">
        {choice && <span key={choice.attempt}>{verdict} {t.rightAnswer}: {correct}</span>}
      </p>
      <details ref={solution} id={solutionId} className="sw-sample-solution course-disclosure mt-4" data-result={outcome || undefined}>
        <summary>
          <span className="sw-solution-show">{showSolution}</span>
          <span className="sw-solution-hide">{hideSolution}</span>
        </summary>
        <div key={choice?.attempt ?? 0} className="sw-sample-feedback">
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
    </div>
  );
}
