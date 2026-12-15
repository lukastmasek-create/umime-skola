"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import type { ClassicText } from "@/i18n/classic";
import { practiceText as copy } from "@/i18n/classic-practice";
import type { Locale } from "@/i18n/config";
import type { GameQuestion } from "@/i18n/game";
import { checkPractice, dealPractice, practicePool, type PracticeCard } from "@/lib/classic-practice";
import "./classic-practice.css";

function FieldBook({ complete = false }: { complete?: boolean }) {
  return (
    <svg className="classic-book" viewBox="0 0 64 54" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <path fill="#10182d" d="M3 42h58v6H41v3H23v-3H3z" />
      <path fill="#654baf" d="M2 23h21v3h18v-3h21v22H40v3H24v-3H2z" />
      <path fill="#af92ff" d="M2 24h4v17h18v3H2zM58 25h4v19H40v-3h18z" />
      <path fill="#d89f57" d="M6 22h52v18H40v3H24v-3H6z" />
      <path fill="#ffefb5" d="M7 18h14v2h5v2h5v19h-5v-2h-6v-2H7zM33 22h5v-2h5v-2h14v19H44v2h-6v2h-5z" />
      <path fill="#b6936b" d="M11 24h11v2H11zM11 29h14v2H11zM11 33h9v2h-9zM40 25h13v2H40zM39 30h14v2H39zM43 34h10v2H43z" />
      <path fill="#ff796e" d="M23 27h5v23h-2v-3h-1v3h-2z" />
      <g className="classic-book-spark">
        <path fill={complete ? "#6ee9b7" : "#ffd363"} d="M29 2h6v5h5v4h5v5h-5v5h-5v5h-6v-5h-5v-5h-5v-5h5V7h5z" />
        <path fill="#fff5c3" d="M31 6h2v5h5v3h-5v6h-3v-6h-4v-3h5zM10 7h3V4h2v3h3v2h-3v3h-2V9h-3zM49 10h3V7h2v3h3v2h-3v3h-2v-3h-3z" />
      </g>
    </svg>
  );
}

type PracticeCopy = { locale: Locale; t: ClassicText };
export function ClassicPractice({ game, locale, questions, results, t }: PracticeCopy & {
  game: string;
  questions: GameQuestion[];
  results: { id: string; correct: boolean }[];
}) {
  const [deck, setDeck] = useState<{ cards: PracticeCard[]; entry: number } | null>(null);
  const entry = useRef(0);
  const deckPresence = useExitPresence(deck);
  const opener = useRef<HTMLButtonElement>(null);
  const pool = practicePool(game, questions, results);
  if (!pool.items.length) return null;
  const title = pool.targeted ? copy.mistakes[locale] : copy.sample[locale];
  const count = pool.targeted ? pool.items.length : Math.min(3, pool.items.length);
  return (
    <section className="classic-practice classic-practice-launch">
      <FieldBook />
      <p>{copy.private[locale]}</p>
      <button type="button" className="classic-practice-main" aria-haspopup="dialog" ref={opener}
        onClick={() => setDeck({ cards: dealPractice(pool.items, count), entry: ++entry.current })}>
        {title} ({count})
      </button>
      {deckPresence.value && (
        <PracticeDialog key={deckPresence.value.entry} initial={deckPresence.value.cards} locale={locale} title={title} t={t}
          onClose={() => {
            setDeck(null);
            opener.current?.focus({ preventScroll: true });
          }} />
      )}
    </section>
  );
}

// Keep this inside the existing FinishCard lifecycle. There is deliberately
// no game answer event, XP award, score write or account synchronization.
function PracticeDialog({ initial, locale, title, t, onClose }: PracticeCopy & {
  initial: PracticeCard[];
  title: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [deck, setDeck] = useState(initial);
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<PracticeCard[]>([]);
  const [picks, setPicks] = useState<number[]>([]);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkPractice>>(null);
  const card = deck[index];
  const done = index === deck.length;
  const last = index === deck.length - 1;
  const ready = !done && (card.kind === "recall" ? !!typed.trim() :
    card.kind === "order" ? picks.length === card.choices.length : picks.length === 1);

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  useEffect(() => {
    if (result) feedback.current?.focus();
    else {
      dialog.current?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [index, result]);

  function check() {
    if (!ready || result) return;
    const outcome = checkPractice(card, picks, typed);
    if (!outcome) return;
    if (!outcome.ok) setMissed((previous) => [...previous, card]);
    setResult(outcome);
  }

  return (
    <dialog
      className="classic-practice classic-practice-dialog" aria-labelledby={titleId} ref={dialog}
      onCancel={(event) => { event.preventDefault(); dialog.current?.close(); onClose(); }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="classic-practice-head">
        <FieldBook complete={done && !missed.length} />
        <strong id={titleId}>{title}</strong>
        <button type="button" onClick={() => { dialog.current?.close(); onClose(); }}>{copy.close[locale]}</button>
      </div>
      <div className="classic-practice-meter" aria-hidden="true">
        <span style={{ width: `${100 * (index + (result ? 1 : 0)) / deck.length}%` }} />
      </div>
      {done ? (
        <div className="classic-practice-complete">
          <h3 ref={heading} tabIndex={-1}>{copy.summary[locale]}</h3>
          <strong>{t.end.correct}: {deck.length - missed.length}/{deck.length}</strong>
          <p>{copy.private[locale]}</p>
          {missed.length > 0 && (
            <button type="button" className="classic-practice-main" onClick={() => {
              setDeck(dealPractice(missed));
              setMissed([]);
              setIndex(0);
            }}>{copy.mistakes[locale]} ({missed.length})</button>
          )}
        </div>
      ) : (
        <>
          <h3 ref={heading} tabIndex={-1}>
            <span>{index + 1}/{deck.length}</span> {card.question.prompt}
          </h3>
          {card.question.image?.startsWith("data:image/") && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="classic-practice-picture" alt="" src={card.question.image} />
          )}
          {result ? (
            <div className="classic-practice-feedback" data-ok={result.ok} ref={feedback} tabIndex={-1}>
              <strong>{result.ok ? `✓ ${t.end.correct}` : copy.compare[locale]}</strong>
              {!result.ok && <p>{t.end.yours}: {result.yours}</p>}
              <p>{t.end.correct}: <b>{result.answer}</b></p>
              {card.question.explanation.trim() && <p><b>{t.end.why}:</b> {card.question.explanation}</p>}
              <button type="button" className="classic-practice-main" onClick={() => {
                setResult(null);
                setPicks([]);
                setTyped("");
                setIndex(index + 1);
              }}>{last ? copy.summary[locale] : copy.next[locale]}</button>
            </div>
          ) : (
            <form autoComplete="off" onSubmit={(event) => { event.preventDefault(); check(); }}>
              {card.kind === "recall" ? (
                <label>{copy.exact[locale]}
                  <input value={typed} onChange={(event) => setTyped(event.currentTarget.value)}
                    autoComplete="off" autoCapitalize="off" spellCheck={false} />
                </label>
              ) : (
                <>
                  {card.kind === "order" && (
                    <div className="classic-practice-order">
                      <p>{copy.arrange[locale]}</p>
                      <p aria-live="polite">{picks.map((i) => card.choices[i]).join(" → ")}</p>
                      <button type="button" disabled={!picks.length} onClick={() => setPicks(picks.slice(0, -1))}>
                        {copy.undo[locale]}
                      </button>
                    </div>
                  )}
                  <div className="classic-practice-grid">
                    {card.choices.map((choice, i) => {
                      const position = picks.indexOf(i);
                      const ordered = card.kind === "order";
                      return (
                        <button key={i} type="button" aria-pressed={position >= 0}
                          onClick={() => setPicks(!ordered ? [i] :
                            position === -1 ? [...picks, i] : picks.filter((n) => n !== i))}>
                          <b>{ordered ? position === -1 ? "·" : position + 1 : String.fromCharCode(65 + i)}</b>
                          <span>{choice}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              <button type="submit" className="classic-practice-main" disabled={!ready}>{t.fill.check}</button>
            </form>
          )}
        </>
      )}
    </dialog>
  );
}
