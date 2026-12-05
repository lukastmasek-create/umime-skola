"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { getAnswerFeedbackText, pickPhrase } from "@/i18n/answer-feedback";
import { emitGameAnswer } from "./game-life-bus";
import "./answer-feedback.css";

export type AnswerFeedbackKind = "correct" | "wrong" | "missed" | "timeUp";

// Barvy kostiček konfet: zlatá, mátová, nebeská, korálová, fialová (paleta herních stránek).
const CONFETTI = ["#ffc933", "#7ee0b0", "#8fd0ff", "#ff8a6b", "#a98bff", "#ffc933", "#7ee0b0", "#8fd0ff"];

// Přátelská reakce na odpověď. Správně: pochvala a voxelové konfety. Špatně: klidné „skoro“,
// správná odpověď a vysvětlení. `compact` je pro rychlé hry, kde se reakce jen mihne.
export function AnswerFeedback({
  kind,
  answer,
  explanation,
  points,
  seed,
  note,
  compact = false,
  showWhyOnCorrect = false,
  children,
}: {
  kind: AnswerFeedbackKind;
  answer?: string;
  explanation?: string;
  points?: number;
  seed?: string;
  note?: string;
  compact?: boolean;
  showWhyOnCorrect?: boolean;
  children?: ReactNode;
}) {
  const params = useParams<{ locale?: string }>();
  const t = getAnswerFeedbackText(params?.locale);
  const ok = kind === "correct";
  const key = seed ?? answer ?? "";
  const headline =
    kind === "correct"
      ? pickPhrase(t.cheers, key)
      : kind === "missed"
        ? pickPhrase(t.missed, key)
        : kind === "timeUp"
          ? t.timeUp
          : pickPhrase(t.almost, key);
  const why = explanation?.trim();
  const showWhy = !!why && (!ok || showWhyOnCorrect) && !compact;
  const showWhyCompact = !!why && !ok && compact;

  // Oživovací vrstva her (GameLife) reaguje na každou novou reakci.
  const delivered = useRef<string | null>(null);
  useEffect(() => {
    const signal = JSON.stringify([kind,key]);
    if(delivered.current===signal)return;
    delivered.current=signal;
    emitGameAnswer(kind === "correct");
  }, [kind, key]);

  return (
    <div className={`afb ${ok ? "afb-ok" : "afb-miss"} ${compact ? "afb-compact" : ""}`} role="status" aria-live="polite">
      {ok && (
        <span className="afb-confetti" aria-hidden>
          {CONFETTI.map((color, i) => (
            <i key={i} style={{ "--c": color, "--i": i } as React.CSSProperties} />
          ))}
        </span>
      )}
      <p className="afb-head">
        <span className="afb-badge" aria-hidden>{ok ? "✓" : "↺"}</span>
        <span className="afb-title">{headline}</span>
        {ok && points !== undefined && points > 0 && <span className="afb-points">{t.points.replace("{n}", String(points))}</span>}
        {note && <span className="afb-note">{note}</span>}
      </p>
      {!ok && answer && (
        <p className="afb-answer">
          <span className="afb-label">{t.rightAnswer}:</span> <strong>{answer}</strong>
        </p>
      )}
      {showWhyCompact && <p className="afb-why-inline">💡 {why}</p>}
      {showWhy && (
        <div className="afb-why">
          <p className="afb-label">💡 {t.why}</p>
          <p>{why}</p>
        </div>
      )}
      {!ok && !compact && <p className="afb-comfort">{t.comfort}</p>}
      {children}
    </div>
  );
}
