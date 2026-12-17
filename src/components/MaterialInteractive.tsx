"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { seededShuffle, type PracticeCard, type PracticeQuestion } from "@/lib/materials/practice";
import { StudyChoices, StudyProgress } from "./StudyChoices";

// Interaktivní části výukových materiálů: mini kvíz v textu, otáčecí kartičky a procvičování na konci tématu.
export type InteractiveLabels = {
  check: string; right: string; wrong: string; cards: string;
  cardPrompt: string; cardAnswer: string; hideCardAnswers: string; cardAnswersHidden: string;
  practice: string; again: string; score: string;
};

export function QuizBlock({ question, options, answer, why, labels }: { question: string; options: string[]; answer: number; why?: string; labels: InteractiveLabels }) {
  // pořadí možností podle otázky, ať první není vždy správná
  const order = useMemo(() => seededShuffle(options.map((_, i) => i), question), [options, question]);
  const [picked, setPicked] = useState<number | null>(null);
  const promptId = useId();
  const prompt = useRef<HTMLParagraphElement>(null);
  const retryFocus = useRef(false);
  useEffect(() => {
    if (!retryFocus.current || picked !== null) return;
    retryFocus.current = false;
    prompt.current?.focus();
  }, [picked]);
  return (
    <div className="study-panel study-quiz">
      <p className="study-label">{labels.check}</p>
      <p id={promptId} ref={prompt} tabIndex={-1} className="study-prompt">{question}</p>
      <StudyChoices options={options} order={order} picked={picked} answer={answer} onPick={(i) => setPicked((current) => current ?? i)} />
      <div role="status">
        {picked !== null && (
          <p className="study-feedback" data-correct={picked === answer || undefined}>
            {picked === answer ? labels.right : `${labels.wrong} ${options[answer]}`}
            {why && <span className="block font-normal text-[var(--muted)]">{why}</span>}
          </p>
        )}
      </div>
      {picked !== null && (
        <button
          type="button"
          className="course-action study-quiz-retry"
          aria-describedby={promptId}
          onClick={() => {
            retryFocus.current = true;
            setPicked(null);
          }}
        >
          <span aria-hidden="true">↻</span>
          <span>{labels.again}</span>
        </button>
      )}
    </div>
  );
}

export function CardsBlock({ items, labels }: { items: PracticeCard[]; labels: InteractiveLabels }) {
  const flipHintId = useId();
  const deckId = useId();
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [lastAction, setLastAction] = useState<number | "hide" | null>(null);
  const announced = lastAction === "hide" ? labels.cardAnswersHidden
    : lastAction === null ? null : items[lastAction]?.[open.has(lastAction) ? 1 : 0];
  return (
    <div className="study-flashcards">
      <div className="study-flashcards-header">
        <p id={flipHintId} className="study-label">{labels.cards}</p>
        {items.length > 1 && (
          <button
            type="button"
            className="study-deck-reset"
            aria-controls={deckId}
            aria-disabled={open.size === 0}
            onClick={() => {
              if (open.size === 0) return;
              setOpen(new Set());
              setLastAction("hide");
            }}
          >
            {labels.hideCardAnswers}
          </button>
        )}
      </div>
      <div className="sr-only" role="status">
        {announced && <span key={String(lastAction) + ":" + announced}>{announced}</span>}
      </div>
      <div id={deckId} className="materials-flashcards study-deck study-deck-enhanced">
        {items.map(([front, back], i) => {
          const on = open.has(i);
          return (
            <button
              key={i}
              type="button"
              aria-describedby={flipHintId}
              onClick={() => {
                setOpen((s) => new Set(s.has(i) ? [...s].filter((x) => x !== i) : [...s, i]));
                setLastAction(i);
              }}
              className="study-tile study-flip"
              data-turned={on || undefined}
            >
              {/* Both faces size the same grid cell, so flipping cannot move the next row. */}
              <span aria-hidden={on}><span className="study-card-side" aria-hidden="true">{labels.cardPrompt}</span>{front}</span>
              <span aria-hidden={!on}><span className="study-card-side" aria-hidden="true">{labels.cardAnswer}</span>{back}</span>
            </button>
          );
        })}
      </div>
      <noscript>
        <div className="materials-flashcards study-deck study-deck-fallback">
          {items.map(([front, back], i) => (
            <details key={i} className="study-deck-native">
              <summary>{front}</summary>
              <p>{back}</p>
            </details>
          ))}
        </div>
      </noscript>
    </div>
  );
}

export function TopicPractice({ cards, questions, labels, headingId }: {
  cards: PracticeCard[];
  questions: PracticeQuestion[];
  labels: InteractiveLabels & { nextQuestion: string; showResult: string };
  headingId?: string;
}) {
  const [{ i, picked, score }, setAttempt] = useState<{ i: number; picked: number | null; score: number }>({ i: 0, picked: null, score: 0 });
  const focusTarget = useRef<HTMLParagraphElement>(null);
  const moveFocus = useRef(false);
  const q = questions[i];

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    focusTarget.current?.focus();
  }, [i]);

  if (!cards.length && !questions.length) return null;
  return (
    <section className="study-panel study-topic mt-10" aria-labelledby={headingId}>
      <h2 id={headingId} tabIndex={headingId ? -1 : undefined} className={headingId ? "type-h3 materials-study-target" : "type-h3"}>{labels.practice}</h2>
      {questions.length > 0 &&
        (!q ? (
          <div className="study-summary flex flex-wrap items-center gap-3">
            <p ref={focusTarget} tabIndex={-1} className="font-bold">{labels.score.replace("{a}", String(score)).replace("{b}", String(questions.length))}</p>
            <button type="button" onClick={() => {
              moveFocus.current = true;
              setAttempt({ i: 0, picked: null, score: 0 });
            }} className="course-action" data-primary>
              {labels.again}
            </button>
          </div>
        ) : (
          <div>
            <div className="study-stats">
              <span className="study-label">{i + 1} / {questions.length}</span>
              <span className="study-score"><span aria-hidden="true">✓ </span><span className="sr-only">{labels.right} </span>{score}</span>
              <StudyProgress complete={i + Number(picked !== null)} total={questions.length} />
            </div>
            <p ref={focusTarget} tabIndex={-1} className="study-prompt">{q.question}</p>
            <StudyChoices
              options={q.options}
              picked={picked}
              answer={q.answer}
              onPick={(k) => setAttempt((current) => current.i !== i || current.picked !== null ? current : {
                ...current, picked: k, score: current.score + Number(k === q.answer),
              })}
            />
            <div role="status">
              {picked !== null && (
                <p className="study-feedback" data-correct={picked === q.answer || undefined}>
                  {picked === q.answer ? labels.right : `${labels.wrong} ${q.options[q.answer]}`}
                </p>
              )}
            </div>
            {picked !== null && (
              <button type="button" className="course-action mt-3" data-primary onClick={() => {
                moveFocus.current = true;
                setAttempt((current) => current.i !== i || current.picked === null ? current : {
                  ...current, i: i + 1, picked: null,
                });
              }}>
                {i + 1 === questions.length ? labels.showResult : labels.nextQuestion}
              </button>
            )}
          </div>
        ))}
      {cards.length > 0 && <CardsBlock items={cards} labels={labels} />}
    </section>
  );
}
