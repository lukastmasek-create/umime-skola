"use client";

import { useId, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { fmt, type LiveText } from "@/i18n/live";
import { recall as copy } from "@/i18n/live-recall";
import type { RecallCard } from "@/lib/live/round-recall";

// End-of-game only. Deliberately separate controls from the live answer form:
// no identity, clock, networking, rewards, storage or shared answer callback.
export function PrivateRecall({ locale, t, cards }: { locale: Locale; t: LiveText; cards: RecallCard[] }) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const current = cards[index];
  if (!current) return null;
  const answered = pick !== null;
  const solved = current.correct === pick;

  function visit(next: number) {
    setIndex(next);
    setPick(null);
    prompt.current?.focus();
  }

  return (
    <details className="lr-practice">
      <summary>
        <span>{copy.practice[locale]} <b>{cards.length}</b></span>
        <small>{copy.private[locale]}</small>
      </summary>
      <div className="lr-practice__body">
        <h2 tabIndex={-1} ref={prompt} id={id}>
          <small>{fmt(t.play.questionOf, { n: index + 1, total: cards.length })}</small>
          {current.prompt}
        </h2>
        <div className="lr-practice__choices" role="group" aria-labelledby={id}>
          {current.options.map((text, i) => {
            const result = !answered ? undefined : i === current.correct ? "correct" : i === pick ? "miss" : undefined;
            return (
              <button
                type="button" key={i} data-result={result}
                aria-pressed={pick === i} aria-disabled={answered}
                onClick={() => { if (!answered) setPick(i); }}
              >
                <b aria-hidden="true">{result ? result === "correct" ? "✓" : "×" : String.fromCharCode(65 + i)}</b>
                {text}
              </button>
            );
          })}
        </div>
        <div role="status" aria-atomic="true">
          {answered && (
            <div className="lr-practice__feedback">
              <strong>{solved ? t.play.correct : t.play.wrong}</strong>
              <p>{t.play.correctAnswer}: <b>{current.options[current.correct]}</b></p>
              <p>{copy.original[locale]}: {current.choice === null ? copy.skipped[locale] : current.options[current.choice]}</p>
              {current.explanation && <p>{current.explanation}</p>}
            </div>
          )}
        </div>
        <div className="lr-practice__nav">
          {cards.length > 1 && <button type="button" disabled={index === 0} onClick={() => visit(index - 1)}>← {copy.previous[locale]}</button>}
          {answered && <button type="button" onClick={() => visit(index)}>{copy.retry[locale]}</button>}
          {cards.length > 1 && <button type="button" disabled={index + 1 === cards.length} onClick={() => visit(index + 1)}>{copy.next[locale]} →</button>}
        </div>
      </div>
    </details>
  );
}
