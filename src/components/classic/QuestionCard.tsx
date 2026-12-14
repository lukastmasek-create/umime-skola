"use client";

import type { ReactNode, Ref } from "react";
import type { Shuffled } from "@/lib/classic-games";
import { AnswerFeedback } from "@/components/arena/AnswerFeedback";

const LETTERS = ["A", "B", "C", "D"];
// Každé písmeno má svou barvu (zlatá, nebeská, korálová, mátová), ať se odpovědi dají snadno rozlišit.
const TONES = ["#ffc933", "#8fd0ff", "#ff8a6b", "#7ee0b0"];

// Otázka se čtyřmi možnostmi. Po výběru (`picked`) se správná odpověď zvýrazní zeleně a špatná červeně
// a pod otázkou se ukáže přátelská reakce (pochvala, nebo správná odpověď s vysvětlením).
export function QuestionCard({
  q,
  picked,
  hidden = [],
  onPick,
  disabled = false,
  votes,
  promptRef,
  promptBadge,
  numbered = false,
  feedback = true,
  feedbackNote,
  compactFeedback = false,
}: {
  q: Shuffled;
  picked: number | null;
  hidden?: number[];
  onPick: (i: number) => void;
  disabled?: boolean;
  votes?: number[];
  promptRef?: Ref<HTMLHeadingElement>;
  promptBadge?: ReactNode;
  numbered?: boolean;
  feedback?: boolean;
  feedbackNote?: string;
  compactFeedback?: boolean;
}) {
  const promptClass = "refresh-game-prompt text-lg font-bold wrap-anywhere sm:text-xl";
  const prompt = promptBadge ? <>{promptBadge}<span>{q.prompt}</span></> : q.prompt;
  const revealed = picked !== null;
  const answeredRight = revealed && picked === q.correct;
  return (
    <div className="flex flex-col gap-2">
      {promptRef ? (
        <h2 ref={promptRef} tabIndex={-1} className={`${promptClass} scroll-mt-24 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring,var(--brand-500))]`}>
          {prompt}
        </h2>
      ) : <p className={promptClass}>{prompt}</p>}
      {q.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" decoding="async" src={q.image} alt="" className="max-h-40 w-auto max-w-full self-start rounded-xl border border-[var(--border)] object-contain" />
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((opt, i) => {
          const gone = hidden.includes(i);
          const state = !revealed ? "" : i === q.correct ? "qc-right" : i === picked ? "qc-wrong" : "qc-dim";
          return (
            <button
              key={i}
              type="button"
              aria-keyshortcuts={numbered && i < 4 ? String(i + 1) : undefined}
              disabled={disabled || revealed || gone}
              onClick={() => onPick(i)}
              className={`qc-option card relative flex min-h-12 min-w-0 items-center gap-3 overflow-hidden px-3 py-2 text-left text-base font-semibold leading-snug transition hover:-translate-y-0.5 ${state} ${gone ? "invisible" : ""}`}
              style={{ "--qc-c": TONES[i % TONES.length] } as React.CSSProperties}
            >
              <span className="qc-letter flex h-7 w-7 shrink-0 items-center justify-center text-sm font-extrabold">
                {numbered ? i + 1 : LETTERS[i]}
              </span>
              <span className="relative z-10 min-w-0 wrap-anywhere">{opt}</span>
              {state === "qc-right" && <span className="qc-mark relative z-10" aria-hidden>✓</span>}
              {state === "qc-wrong" && <span className="qc-mark relative z-10" aria-hidden>✗</span>}
              {votes && !revealed && (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 bg-[var(--accent-500)]/20"
                  style={{ width: `${votes[i]}%` }}
                />
              )}
              {votes && !revealed && <span className="relative z-10 ml-auto text-xs tabular-nums text-[var(--muted)]">{votes[i]} %</span>}
            </button>
          );
        })}
      </div>
      {feedback && revealed && q.correct >= 0 && (
        <AnswerFeedback
          kind={answeredRight ? "correct" : "wrong"}
          answer={q.options[q.correct]}
          explanation={q.explanation}
          seed={q.id ?? q.prompt}
          note={feedbackNote}
          compact={compactFeedback}
        />
      )}
    </div>
  );
}
