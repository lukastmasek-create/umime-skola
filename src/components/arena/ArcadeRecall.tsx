import { useId, useRef, useState } from "react";
import { getAnswerFeedbackText } from "@/i18n/answer-feedback";
import { arcadeRecall as copy } from "@/i18n/arcade-recall";
import type { Locale } from "@/i18n/config";
import { getGameText, type GameQuestion } from "@/i18n/game";
import type { GameSlug } from "@/lib/games";
import { ArcadeLandscape } from "./ArcadeLandscape";
import { ANSWER_LETTERS } from "./GameAnswerList";

export type ArcadeMistake = GameQuestion & { picked?: number };

// Read-only practice: never run the engine, emit answer events, or write a second result.
// Wrong picks go to the back of the queue, with the options shifted on every revisit.
export function ArcadeRecall({ game, locale, mistakes }: {
  game: GameSlug;
  locale: Locale;
  mistakes: ArcadeMistake[];
}) {
  const title = useId();
  const questionId = useId();
  const [deck, setDeck] = useState(() => mistakes
    .filter(q => q.options[q.correctIndex] && q.options.every(a => a?.trim()) && new Set(q.options.map(a => a.trim())).size === 4)
    .map((question, i) => ({ question, shift: 1 + i % 3 })));
  const [started, setStarted] = useState(false);
  const [selection, setSelection] = useState<number | null>(null);
  const [resolved, setResolved] = useState(0);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  if (!deck.length) return null;

  const { question: q, shift } = deck[0];
  const answered = selection !== null;
  const correct = selection === q.correctIndex;
  const total = deck.length + resolved;
  const fixed = resolved + Number(correct);
  const done = fixed === total;
  const t = getGameText(locale);
  const feedback = getAnswerFeedbackText(locale);

  function advance() {
    if (answered) {
      if (correct) {
        setResolved(resolved + 1);
        setDeck(deck.slice(1));
      } else {
        setDeck([...deck.slice(1), { question: q, shift: 1 + shift % 3 }]);
      }
    }
    setStarted(true);
    setSelection(null);
    requestAnimationFrame(() => promptRef.current?.focus());
  }

  return (
    <section className="arcade-recall" aria-labelledby={title}>
      <div className="arcade-recall-art">
        <ArcadeLandscape game={game} energy={fixed / total} />
      </div>
      <div className="arcade-recall-intro">
        <h3 id={title}>{copy.title[locale]} <span aria-live="polite" aria-atomic="true">{fixed} / {total}</span></h3>
        <p>{copy.detail[locale]}</p>
      </div>
      {!started ? (
        <button type="button" className="arcade-recall-cta" onClick={advance}>{copy.start[locale]}</button>
      ) : (
        <div className="arcade-recall-turn">
          <h4 id={questionId} tabIndex={-1} ref={promptRef}>{q.prompt}</h4>
          {!answered ? (
            <div className="arcade-recall-choices" role="group" aria-labelledby={questionId}>
              {ANSWER_LETTERS.map((letter, i) => {
                const index = (i + shift) % 4;
                return (
                  <button type="button" key={letter} onClick={() => {
                    setSelection(index);
                    requestAnimationFrame(() => feedbackRef.current?.focus());
                  }}>
                    <b aria-hidden="true">{letter}</b>
                    <span>{q.options[index]}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div tabIndex={-1} ref={feedbackRef} className="arcade-recall-feedback">
                {correct && <strong>✓ {done ? copy.done[locale] : t.correct}</strong>}
                {q.picked !== undefined && q.picked !== selection && (
                  <p>{copy.inRound[locale]}: <del>{q.options[q.picked]}</del></p>
                )}
                {!correct && <p>{copy.selected[locale]}: <del>{q.options[selection]}</del></p>}
                <p>{feedback.rightAnswer}: <strong>{q.options[q.correctIndex]}</strong></p>
                {q.explanation?.trim() && <p><b>{feedback.why}:</b> {q.explanation}</p>}
                {!correct && deck.length > 1 && <p>{copy.returns[locale]}</p>}
              </div>
              {!done && <button type="button" className="arcade-recall-cta" onClick={advance}>
                {!correct && deck.length === 1 ? copy.tryAgain[locale] : t.next}
              </button>}
            </>
          )}
        </div>
      )}
    </section>
  );
}
