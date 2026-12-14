"use client";

import { useEffect, useRef, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { QuestionCard } from "./classic/QuestionCard";
import { forPractice, type PracticeItem } from "./daily-practice";
import "./daily-practice.css";

const title = tr8("Zkus znovu otázky, které nevyšly", "Retry missed questions", "Verpasste Fragen noch mal üben", "Повторить вопросы с ошибками", "Повторити запитання з помилками", "間違えた問題に再挑戦", "Reintentar las preguntas falladas", "Revoir les questions manquées");
const note = tr8(
  "Jen otázky z této návštěvy. Bez časomíry, bodů nebo XP. Výsledek dne se nezmění.",
  "Only questions from this visit. No timer, points or XP. Today’s score stays the same.",
  "Nur Fragen aus diesem Besuch. Ohne Zeitlimit, Punkte oder XP. Dein Tagesergebnis bleibt gleich.",
  "Только вопросы из этого сеанса. Без таймера, очков и XP. Итог дня не изменится.",
  "Лише запитання з цього сеансу. Без таймера, балів і XP. Результат дня не зміниться.",
  "今回の問題だけを復習します。時間制限もポイントやXPの加算もなく、今日の成績は変わりません。",
  "Solo preguntas de esta visita. Sin tiempo límite, puntos ni XP. Tu resultado de hoy no cambia.",
  "Seulement les questions de cette visite. Pas de chrono, de points ni d’XP. Ton score du jour ne change pas.",
);
const tally = tr8("Tentokrát správně", "Correct this time", "Diesmal richtig", "Верно на этот раз", "Цього разу правильно", "今回の正解数", "Aciertos esta vez", "Bonnes réponses cette fois");
const again = tr8("Procvičit znovu", "Practise again", "Erneut üben", "Повторить", "Повторити", "もう一度練習", "Volver a practicar", "Réessayer");

// A sunrise advances one step for each question reviewed, not for each point.
function Sunrise({ progress }: { progress: number }) {
  return (
    <svg className="dq-sunrise" viewBox="0 0 96 40" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#fff1d2" d="M7 6h2v2H7zM32 13h2v2h-2zM67 8h2v2h-2zM85 13h2v2h-2zM17 10h8v2h5v2H9v-2h8z" />
      <g style={{ transform: `translateY(${Math.round((1 - progress) * 17)}px)` }}>
        <path fill="#ffb143" d="M43 4h10v2h4v4h2v10h-3v4H40v-4h-3V10h2V6h4z" />
        <path fill="#ffef97" d="M43 6h10v3h3v10H40V9h3z" />
      </g>
      <path fill="#55468a" d="M0 19h8v-4h9v4h8v5h10v4h13v-4h9v-4h5v-6h10v4h11v5h13v17H0z" />
      <path fill="#243565" d="M0 26h8v-3h10v3h8v5h20v-3h17v-4h10v-4h9v-3h7v4h7v19H0z" />
      <path fill="#967abc" d="M25 35h46v2H25zM35 31h22v2H35z" />
      <path fill="#121d3c" d="M0 34h6v-8h4v-7h4v7h4v8h5v6H0zM64 40v-3h9v-5h7v-8h3v-6h4v6h3v8h6v8z" />
    </svg>
  );
}

export function DailyPractice({ locale, items }: { locale: Locale; items: PracticeItem[] }) {
  const t = getDailyQuizText(locale);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [pass, setPass] = useState(0);
  const prompt = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (picked === null ? prompt.current : feedback.current)?.focus();
  }, [index, picked, pass]);

  const q = items[index] ? forPractice(items[index], index + pass) : null;
  const seen = index + Number(picked !== null);
  return (
    <details className="practice-card dq-practice">
      <summary>
        <Sunrise progress={seen / items.length} />
        <span>{title[locale]} ({items.length})</span>
      </summary>
      <p className="dq-note">{note[locale]}</p>
      {q ? (
        <>
          <p className="dq-step">{t.question.replace("{a}", String(index + 1)).replace("{b}", String(items.length))}</p>
          <QuestionCard q={q} picked={picked} feedback={false} promptRef={prompt} onPick={(choice) => {
            if (picked !== null) return;
            moveFocus.current = true;
            setPicked(choice);
            if (choice === q.correct) setHits((n) => n + 1);
          }} />
          {picked !== null && (
            <>
              <div className="dq-why" tabIndex={-1} ref={feedback} data-correct={picked === q.correct}>
                <strong>{picked === q.correct ? t.correct : `${t.correctWas}: ${q.options[q.correct]}`}</strong>
                {q.explanation && <p>{q.explanation}</p>}
              </div>
              <button type="button" className="course-action" data-primary onClick={() => {
                moveFocus.current = true;
                setPicked(null);
                setIndex((n) => n + 1);
              }}>{index === items.length - 1 ? t.finish : t.next}</button>
            </>
          )}
        </>
      ) : (
        <>
          <h2 className="type-h3" ref={prompt} tabIndex={-1}>{tally[locale]}: {hits}/{items.length}</h2>
          <button type="button" className="course-action" data-primary onClick={() => {
            moveFocus.current = true;
            setIndex(0);
            setHits(0);
            setPass((n) => n + 1);
          }}>{again[locale]}</button>
        </>
      )}
    </details>
  );
}
