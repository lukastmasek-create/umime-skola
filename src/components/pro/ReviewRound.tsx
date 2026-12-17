"use client";

import { useId, useRef, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import "./review-round.css";

type Card = { front: string; back: string; explanation?: string };

const copy = {
  title: tr8("Rychlé opakování", "Quick review", "Kurz wiederholen", "Быстрое повторение", "Швидке повторення", "クイック復習", "Repaso rápido", "Révision rapide"),
  reveal: tr8("Ukázat odpověď", "Show answer", "Antwort zeigen", "Показать ответ", "Показати відповідь", "答えを見る", "Ver respuesta", "Voir la réponse"),
  answer: tr8("Moje odpověď (nepovinné)", "My answer (optional)", "Meine Antwort (optional)", "Мой ответ (необязательно)", "Моя відповідь (необов’язково)", "自分の答え（任意）", "Mi respuesta (opcional)", "Ma réponse (facultatif)"),
  again: tr8("Ještě procvičit", "Review again", "Weiter üben", "Повторить", "Повторити", "再挑戦", "Repasar", "À revoir"),
  known: tr8("Už umím", "I know it", "Kann ich", "Уже знаю", "Вже знаю", "覚えた", "Ya lo sé", "Acquis"),
  retry: tr8("Zopakovat označené", "Retry marked cards", "Markierte wiederholen", "Повторить отмеченные", "Повторити позначені", "選んだカードを復習", "Repetir marcadas", "Revoir la sélection"),
  reset: tr8("Začít znovu", "Start over", "Neu starten", "Начать заново", "Почати знову", "最初から", "Reiniciar", "Recommencer"),
};

export function ReviewRound({ cards, locale }: { cards: Card[]; locale: Locale }) {
  const title = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [round, setRound] = useState(cards);
  const [index, setIndex] = useState(0);
  const [retry, setRetry] = useState<Card[]>([]);
  const [answer, setAnswer] = useState("");
  const [shown, setShown] = useState(false);
  const card = round[index];

  function nextCard(repeat: boolean) {
    if (repeat) setRetry([...retry, card]);
    setIndex(index + 1);
    setShown(false);
    setAnswer("");
    heading.current?.focus();
  }

  function start(next: Card[]) {
    setRound(next);
    setIndex(0);
    setRetry([]);
    heading.current?.focus();
  }

  if (!cards.length) return null;
  return (
    <section className="review-round print:hidden" aria-labelledby={title}>
      <h3 id={title} ref={heading} tabIndex={-1}>
        {copy.title[locale]} <span>{Math.min(index + 1, round.length)} / {round.length}</span>
      </h3>
      <progress value={index} max={round.length} aria-labelledby={title} />
      <div aria-live="polite" aria-atomic="true">
        {card ? (
          <>
            <p className="review-prompt">{card.front}</p>
            {shown && <div className="review-answer">
              {answer.trim() && <p>{answer}</p>}
              <strong>{card.back}</strong>
              {card.explanation && <p>{card.explanation}</p>}
            </div>}
          </>
        ) : (
          <p className="review-prompt">✓ {copy.known[locale]} · {round.length - retry.length} / {round.length}</p>
        )}
      </div>
      {card && !shown ? (
        <form onSubmit={event => {
          event.preventDefault();
          setShown(true);
          heading.current?.focus();
        }}>
          <input value={answer} maxLength={500} onChange={event => setAnswer(event.target.value)}
            aria-label={copy.answer[locale]} placeholder={copy.answer[locale]} autoComplete="off" />
          <button type="submit">{copy.reveal[locale]}</button>
        </form>
      ) : (
        <div className="review-actions">
          {card ? <>
            <button type="button" onClick={() => nextCard(true)}>{copy.again[locale]}</button>
            <button type="button" onClick={() => nextCard(false)}>✓ {copy.known[locale]}</button>
          </> : <>
            <button type="button" onClick={() => start(cards)}>{copy.reset[locale]}</button>
            {retry.length > 0 && <button type="button" onClick={() => start(retry)}>{copy.retry[locale]} ({retry.length})</button>}
          </>}
        </div>
      )}
    </section>
  );
}
