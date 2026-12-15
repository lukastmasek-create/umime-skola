"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

type Variant = "cards" | "fullscreen" | "list";

export function QuizTemplateDemo({
  variant,
  dict,
  selected: isSelectedTemplate,
  onPick,
}: {
  variant: Variant;
  dict: Dictionary;
  selected: boolean;
  onPick: () => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const templateId = useId();
  const questionId = useId();
  const explanationId = useId();
  const firstOption = useRef<HTMLButtonElement>(null);
  const verdict = useRef<HTMLParagraphElement>(null);
  const needsFocus = useRef(false);

  useLayoutEffect(() => {
    if (!needsFocus.current) return;
    needsFocus.current = false;
    (checked ? verdict.current : firstOption.current)?.focus();
  }, [checked]);

  const { question, options, correctIndex, explanationTitle, explanation } = dict.templates;
  const template = dict.templates[variant === "cards" ? "templateA" : variant === "fullscreen" ? "templateB" : "templateC"];
  const isCorrect = choice === correctIndex;

  function checkAnswer() {
    if (choice === null) return;
    needsFocus.current = true;
    setChecked(true);
  }

  function reset() {
    needsFocus.current = true;
    setChoice(null);
    setChecked(false);
  }

  function optionClasses(i: number) {
    const base =
      variant === "list"
        ? "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors"
        : "rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors";

    if (!checked) {
      return `${base} ${
        choice === i
          ? "border-[var(--brand-500)] bg-[var(--brand-50)]"
          : "border-[var(--border-soft)] bg-[var(--surface)] hover:border-[var(--brand-100)]"
      }`;
    }
    if (i === correctIndex) {
      return `${base} border-[var(--accent-green)] bg-[color-mix(in_srgb,var(--accent-green)_14%,var(--surface))]`;
    }
    if (i === choice) {
      return `${base} border-[var(--danger)] bg-[color-mix(in_srgb,var(--danger)_10%,var(--surface))]`;
    }
    return `${base} border-[var(--border-soft)] bg-[var(--surface)] opacity-60`;
  }

  const letters = ["A", "B", "C", "D"];

  return (
    <div
      data-template-selected={isSelectedTemplate || undefined}
      className={`qt-demo card flex flex-col gap-4 ${
        variant === "fullscreen" ? "gradient-hero border-2" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id={templateId} className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-600)]">
          {template.name}
        </p>
        <button
          id={`${templateId}-pick`}
          aria-labelledby={`${templateId}-pick ${templateId}`}
          onClick={onPick}
          className={`qt-pick btn-bouncy pill px-3 py-1.5 text-xs font-semibold ${
            isSelectedTemplate
              ? "bg-[var(--accent-green)] text-[#101828]"
              : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"
          }`}
        >
          {isSelectedTemplate ? dict.templates.picked : dict.templates.pickThisOne}
        </button>
      </div>

      <p className="text-xs text-[var(--faint)]">
        {template.tagline}
      </p>

      <h3
        id={questionId}
        className={`font-bold ${variant === "fullscreen" ? "text-xl text-center" : "text-base"}`}
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {question}
      </h3>

      <div
        role="group"
        aria-labelledby={questionId}
        className={
          variant === "cards"
            ? "qt-demo-grid grid gap-3"
            : variant === "fullscreen"
              ? "flex flex-col gap-2 mx-auto w-full max-w-sm"
              : "flex flex-col gap-2"
        }
      >
        {options.map((option, i) => (
          <button
            key={option}
            ref={i === 0 ? firstOption : undefined}
            aria-pressed={choice === i}
            aria-disabled={checked || undefined}
            tabIndex={checked ? -1 : undefined}
            onClick={() => !checked && setChoice(i)}
            className={optionClasses(i)}
          >
            {variant === "list" && (
              <span className="pill h-6 w-6 shrink-0 items-center justify-center bg-[var(--surface-muted)] text-xs font-bold">
                {letters[i]}
              </span>
            )}
            {option}
          </button>
        ))}
      </div>

      <div className={variant === "fullscreen" ? "mx-auto w-full max-w-sm" : ""}>
        {!checked ? (
          <button
            onClick={checkAnswer}
            disabled={choice === null}
            className="btn-bouncy w-full bg-[var(--brand-fill)] px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {dict.templates.checkAnswer}
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <p
              ref={verdict}
              tabIndex={-1}
              aria-describedby={explanationId}
              className={`pill px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isCorrect
                  ? "bg-[color-mix(in_srgb,var(--accent-green)_16%,var(--surface))] text-[var(--success-text)]"
                  : "bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))] text-[var(--danger)]"
              }`}
            >
              {isCorrect ? dict.templates.correct : dict.templates.incorrect}
            </p>
            <div id={explanationId} className="rounded-xl bg-[var(--surface-muted)] p-4 text-sm text-[var(--muted)]">
              <p className="mb-1 font-semibold text-[var(--foreground)]">💡 {explanationTitle}</p>
              {explanation}
            </div>
            <button
              onClick={reset}
              className="btn-bouncy btn-secondary self-start px-4 py-2 text-sm font-semibold text-[var(--brand-600)]"
            >
              {dict.templates.nextQuestion}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
