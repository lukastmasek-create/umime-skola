"use client";

import { useEffect, useRef } from "react";
import "./classic-quiz.css";

// Keep game shortcuts away from navigation, help, text entry and result dialogs.
export function isQuizKey(e: KeyboardEvent) {
  if (e.repeat || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false;
  const el = e.target;
  if (!(el instanceof HTMLElement) || el === document.body) return true;
  if (el.isContentEditable || el.closest("dialog, input, select, textarea, a, summary, [role=slider]")) return false;
  return !!el.closest(".classic-quiz, .fs-classic h1");
}

// A revealed answer becomes disabled. Return keyboard users to the next prompt
// unless they moved elsewhere while the feedback was showing.
export function useQuizPrompt(turn: number, lifelines?: object) {
  const prompt = useRef<HTMLHeadingElement>(null);
  const previous = useRef<Element | null>(null);
  function rememberFocus() {
    const active = document.activeElement;
    previous.current = active?.matches(":focus-visible") ? active : null;
  }
  useEffect(() => {
    if (previous.current && (document.activeElement === document.body || document.activeElement === previous.current)) {
      prompt.current?.focus();
    }
    previous.current = null;
  }, [turn, lifelines]);
  return { prompt, rememberFocus };
}

// A penalty can end the game before its feedback delay expires. Never advance
// the first question of a replay with a callback from the previous round.
export function useQuizAdvance(playing: boolean) {
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!playing) return;
    return () => window.clearTimeout(pending.current);
  }, [playing]);
  return (advance: () => void, delay: number) => {
    pending.current = window.setTimeout(advance, delay);
  };
}

export function QuizClock({ label, left, total }: { label: string; left: number; total: number }) {
  const remaining = Math.min(1, left / total);
  return (
    <div className="quiz-clock" data-low={remaining < 0.25}>
      <span role="timer">{label}: <strong>{left} s</strong></span>
      <div aria-hidden="true"><div style={{ transform: `scaleX(${remaining})` }} /></div>
    </div>
  );
}
