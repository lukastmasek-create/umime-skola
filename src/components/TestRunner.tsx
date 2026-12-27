"use client";

import { CourseCompanion, useCompanionController } from "@/components/CourseCompanion";
import { DailyRecap } from "@/components/DailyChallenges";
import { CompletionJourney } from "@/components/CompletionJourney";
import { ANSWER_LETTERS } from "@/components/arena/GameAnswerList";
import { tr8, type Locale } from "@/i18n/config";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { TestText } from "@/i18n/test";
import { QUESTIONS_PER_TEST, rotationOrder, type SeenRounds } from "@/lib/game-rotation";
import { loadSeenRounds, rememberSeenRound } from "@/lib/game-rotation-client";

export type TestQuestion = {
  id: string;
  prompt: string;
  answers: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
};

const choiceNote = tr8(
  "U každé otázky vyber jednu odpověď.", "Choose one answer per question.",
  "Wähle pro Frage eine Antwort.", "Выбери один ответ на каждый вопрос.",
  "Вибери одну відповідь на кожне запитання.", "各問題で答えを一つ選んでください。",
  "Elige una respuesta por pregunta.", "Choisis une réponse par question.",
);

const normalize = (value: string) => value.trim().toLowerCase();

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gapParts(prompt: string) {
  return prompt.split("___");
}

function filledPrompt(question: TestQuestion) {
  const parts = gapParts(question.prompt);
  return parts.reduce((text, part, i) => text + part + (question.answers[i] ?? ""), "");
}

function isCorrect(question: TestQuestion, typed: string[] | undefined, choice: number | null | undefined) {
  if (question.answers.length > 0) {
    return question.answers.every((answer, i) => normalize(typed?.[i] ?? "") === normalize(answer));
  }
  return choice === question.correctIndex;
}

export function TestRunner({
  locale,
  courseId,
  difficulty,
  title,
  t,
  questions,
  pool,
  courseSlug,
  categorySlug,
  loggedIn = false,
  initialRounds = [],
  backHref,
}: {
  locale: Locale;
  courseId?: string;
  difficulty?: number;
  title: string;
  t: TestText;
  questions: TestQuestion[];
  pool?: TestQuestion[];
  courseSlug?: string;
  categorySlug?: string;
  loggedIn?: boolean;
  initialRounds?: SeenRounds;
  backHref: string;
}) {
  const companion = useCompanionController();
  const [typed, setTyped] = useState<Record<string, string[]>>({});
  const [choices, setChoices] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewMissedOnly, setReviewMissedOnly] = useState(false);
  const reviewName = useId();
  const testHeading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const [xpGained, setXpGained] = useState(0);
  const [savingRotation, setSavingRotation] = useState(false);

  // Přihlášený žák dostane výběr s rotací už ze serveru. Host si rotaci řeší
  // až v prohlížeči (localStorage), proto se jeho otázky zvolí po mountnutí –
  // díky tomu nevzniká nesoulad mezi serverem a klientem při hydrataci.
  const [activeQuestions, setActiveQuestions] = useState<TestQuestion[]>(loggedIn ? questions : []);
  const [ready, setReady] = useState(loggedIn);

  useEffect(() => {
    if (loggedIn) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const level = difficulty ?? 1;
      const rounds = courseSlug ? loadSeenRounds(courseSlug, level) : initialRounds;
      const source = pool && pool.length ? pool : questions;
      const ordered = rotationOrder(shuffle(source), rounds);
      setActiveQuestions(ordered.slice(0, QUESTIONS_PER_TEST));
      setReady(true);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loggedIn, courseSlug, difficulty]);

  useEffect(() => {
    if (!submitted) return;
    const heading = resultHeading.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start", behavior: "instant" });
  }, [submitted]);

  // Completion is independent of correctness: even an incorrect choice or
  // typed answer counts, but every gap in a multi-gap question must be filled.
  const completion = submitted ? [] : activeQuestions.map((q) =>
    q.answers.length > 0
      ? q.answers.every((_, i) => (typed[q.id]?.[i] ?? "").trim() !== "")
      : choices[q.id] != null,
  );
  const answeredCount = completion.filter(Boolean).length;
  const firstIncomplete = completion.indexOf(false);
  const firstMissedIndex = submitted
    ? activeQuestions.findIndex((q) => !isCorrect(q, typed[q.id], choices[q.id]))
    : -1;
  const correctCount = submitted
    ? activeQuestions.filter((q) => isCorrect(q, typed[q.id], choices[q.id])).length
    : 0;
  const showReviewScope = submitted && firstMissedIndex >= 0 && correctCount > 0;
  const shownCount = showReviewScope && reviewMissedOnly ? activeQuestions.length - correctCount : activeQuestions.length;
  const percent = activeQuestions.length ? Math.round((correctCount / activeQuestions.length) * 100) : 0;
  const gradeIndex = percent >= 90 ? 0 : percent >= 75 ? 1 : percent >= 50 ? 2 : percent >= 30 ? 3 : 4;

  async function submitTest() {
    setSubmitted(true);
    const results = activeQuestions.map((q) => ({ id: q.id, correct: isCorrect(q, typed[q.id], choices[q.id]) }));
    const correct = results.filter((r) => r.correct).length;
    companion.emit(correct === results.length ? "complete" : "incorrect", "test-submitted");
    // Rotace: zapamatujeme si, které otázky tohle kolo obsahovalo, aby se při
    // příštím testu neopakovaly. Host do prohlížeče, přihlášený na server.
    const ids = activeQuestions.map((q) => q.id).filter(Boolean);
    if (ids.length && courseSlug && difficulty) {
      if (loggedIn) {
        // Nový test načítá stav ze serveru, proto s obnovením stránky počkáme.
        setSavingRotation(true);
        void fetch("/api/hra/otacky", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: categorySlug, course: courseSlug, difficulty, ids }),
          keepalive: true,
        }).catch(() => {}).finally(() => setSavingRotation(false));
      } else {
        rememberSeenRound(courseSlug, difficulty, ids);
      }
    }
    // Chyby se zapíšou do opakování a výsledek do mapy kurzů (hostům se nic neuloží).
    fetch("/api/opakovani", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        results,
        course: courseId ? { id: courseId, difficulty } : undefined,
      }),
    }).catch(() => {});
    if (correct <= 0) return;
    try {
      const res = await fetch("/api/xp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "test", amount: correct * 5 }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.gained > 0) setXpGained(data.gained);
    } catch {
      // not logged in or offline: XP is simply not awarded
    }
  }

  function restart() {
    // Signed-in rotation is selected on the server. Guests already have the bank.
    if (loggedIn || !pool?.length) {
      window.location.reload();
      return;
    }
    const rounds = courseSlug ? loadSeenRounds(courseSlug, difficulty ?? 1) : initialRounds;
    setActiveQuestions(rotationOrder(shuffle(pool), rounds).slice(0, QUESTIONS_PER_TEST));
    setTyped({});
    setChoices({});
    setReviewMissedOnly(false);
    setXpGained(0);
    setSubmitted(false);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    testHeading.current?.focus();
  }

  function setGap(id: string, index: number, value: string) {
    setTyped((prev) => {
      const next = [...(prev[id] ?? [])];
      next[index] = value;
      return { ...prev, [id]: next };
    });
  }

  if (!ready) {
    return (
      <div className="course-test flex flex-col gap-5" aria-busy="true">
        <h1 className="course-test-panel type-h1">
          {title}
        </h1>
        <div className="course-test-panel flex flex-col gap-3">
          <div className="h-4 w-24 animate-pulse rounded bg-[var(--surface-muted)]" />
          <div className="h-6 w-3/4 animate-pulse rounded bg-[var(--surface-muted)]" />
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="h-10 animate-pulse rounded-xl bg-[var(--surface-muted)]" />
            <div className="h-10 animate-pulse rounded-xl bg-[var(--surface-muted)]" />
          </div>
        </div>
      </div>
    );
  }

  if (activeQuestions.length === 0) {
    return (
      <div className="course-test">
        <div className="course-test-panel text-[var(--muted)]">
          {t.empty}
          <div className="mt-4">
            <Link href={backHref} className="course-action btn-bouncy">
              {t.backToCourse}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="course-test flex flex-col gap-5">
      <header className="course-test-panel">
        <h1 ref={testHeading} tabIndex={-1} className="type-h1 scroll-mt-24">
          {title}
        </h1>
        <p className="mt-2 text-[var(--muted)]">{activeQuestions.every(q => q.answers.length === 0) ? choiceNote[locale] : t.testsSubtitle}</p>
        {activeQuestions.some(q => q.answers.some(a => /[iíyý]/i.test(a))) && (
          <p className="mt-2 text-[var(--muted)]">{t.strictNote}</p>
        )}
        <div className="mt-3 test-companion-slot"><CourseCompanion cue={companion.cue} guestAvatar="owl" /></div>
      </header>

      {submitted && (
        <div className="course-test-panel" data-answer={percent === 100 ? "correct" : undefined}>
          <h2
            ref={resultHeading}
            tabIndex={-1}
            aria-describedby="course-test-score course-test-grade"
            className="course-test-jump-target type-h3"
          >
            {t.result}
          </h2>
          <p id="course-test-score" className="type-h2 tabular-nums text-[var(--game-gold)]">
            {correctCount} / {activeQuestions.length}
          </p>
          <p id="course-test-grade" className="text-[var(--foreground)]">
            {t.grade}: <span className="font-bold">{gradeIndex + 1}</span> · {t.gradeNames[gradeIndex]} ({percent} %)
          </p>
          {showReviewScope && (
            <fieldset className="course-test-review-scope">
              <legend>{t.reviewScope}</legend>
              <div className="course-test-review-options">
                <label className="course-test-review-option">
                  <input type="radio" name={reviewName} checked={!reviewMissedOnly} onChange={() => setReviewMissedOnly(false)} />
                  <span>{t.reviewAll}</span>
                </label>
                <label className="course-test-review-option">
                  <input type="radio" name={reviewName} checked={reviewMissedOnly} onChange={() => setReviewMissedOnly(true)} />
                  <span>{t.reviewMissed}</span>
                </label>
              </div>
              <p className="course-test-review-count" role="status">
                {t.reviewVisible.replace("{shown}", String(shownCount)).replace("{total}", String(activeQuestions.length))}
              </p>
            </fieldset>
          )}
          {firstMissedIndex >= 0 && (
            <a href="#course-test-first-missed" className="course-action course-test-review-link">
              {t.reviewFirstMissed}
            </a>
          )}
          <CompletionJourney locale={locale} xp={xpGained} levelComplete={percent === 100} />
        </div>
      )}
      {submitted && <DailyRecap locale={locale} refreshKey={xpGained} />}

      {activeQuestions.map((q, qi) => {
        const ok = submitted && isCorrect(q, typed[q.id], choices[q.id]);
        // Keep the original question index and existing first-mistake anchor.
        if (showReviewScope && reviewMissedOnly && ok) return null;
        const parts = gapParts(q.prompt);
        const typedQuestion = q.answers.length > 0;
        const answerId = `course-test-answer-${q.id}`;
        return (
          <div
            key={q.id}
            className="course-test-panel course-test-question flex flex-col gap-3"
            data-answer={submitted ? (ok ? "correct" : "wrong") : undefined}
          >
            <h2
              id={submitted
                ? (qi === firstMissedIndex ? "course-test-first-missed" : undefined)
                : `course-test-question-${qi + 1}`}
              tabIndex={!submitted || qi === firstMissedIndex ? -1 : undefined}
              className="course-test-question-label course-test-jump-target"
            >
              {t.question} {qi + 1}
            </h2>

            {typedQuestion ? (
              <p className="whitespace-pre-wrap text-lg">
                {parts.map((part, i) => (
                  <Fragment key={i}>
                    {part}
                    {i < parts.length - 1 && (
                      <input
                        value={typed[q.id]?.[i] ?? ""}
                        onChange={(e) => setGap(q.id, i, e.target.value)}
                        disabled={submitted}
                        maxLength={24}
                        aria-label={`${t.question} ${qi + 1} · ${i + 1}/${q.answers.length}`}
                        autoComplete="off"
                        spellCheck={false}
                        style={{ width: `${Math.max(3, (q.answers[i]?.length ?? 1) + 2)}ch` }}
                        className="course-test-gap"
                        data-result={submitted
                          ? (normalize(typed[q.id]?.[i] ?? "") === normalize(q.answers[i]) ? "correct" : "wrong")
                          : undefined}
                      />
                    )}
                  </Fragment>
                ))}
              </p>
            ) : (
              <>
                <p className="text-lg" id={answerId + "-prompt"}>{q.prompt}</p>
                <div role="radiogroup" aria-labelledby={answerId + "-prompt"} className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((option, oi) => {
                    const picked = choices[q.id] === oi;
                    const result = submitted && picked ? (ok ? "correct" : "wrong") : undefined;
                    return (
                      <label key={oi} data-result={result} className="course-test-option">
                        <input
                          type="radio"
                          name={answerId}
                          checked={picked}
                          disabled={submitted}
                          aria-describedby={submitted ? answerId : undefined}
                          onChange={() => setChoices((c) => ({ ...c, [q.id]: oi }))}
                        />
                        <span className="course-test-letter" aria-hidden="true">{ANSWER_LETTERS[oi]}</span>
                        <span className="min-w-0 flex-1 wrap-anywhere">{option}</span>
                        {result && <span className="course-test-mark" aria-hidden="true">{result === "correct" ? "✓" : "×"}</span>}
                      </label>
                    );
                  })}
                </div>
              </>
            )}

            {submitted && (
              <div className="course-test-answer">
                {!ok && (
                  <p className="mb-1">
                    <span className="font-semibold">{t.yourAnswer}:</span>{" "}
                    {typedQuestion
                      ? (typed[q.id] ?? []).join(", ") || "—"
                      : choices[q.id] != null
                        ? q.options[choices[q.id] as number]
                        : "—"}
                  </p>
                )}
                <p id={answerId} className="mb-1 font-semibold text-[var(--game-mint)]">
                  {t.correctAnswer}:{" "}
                  {typedQuestion ? filledPrompt(q) : q.options[q.correctIndex]}
                </p>
                <p className="text-[var(--muted)]">
                  <span className="font-semibold">{t.why}:</span> {q.explanation}
                </p>
              </div>
            )}
          </div>
        );
      })}

      <div className="course-test-panel flex flex-wrap items-center gap-3">
        {!submitted && (
          <div className="course-test-answer-progress">
            <p id="course-test-answer-progress">
              {t.answeredQuestions}: <strong>{answeredCount} / {activeQuestions.length}</strong>
            </p>
            {firstIncomplete !== -1 && (
              <a className="course-test-incomplete-link" href={`#course-test-question-${firstIncomplete + 1}`}>
                <span aria-hidden="true">↑</span> {t.firstIncomplete}
              </a>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={submitted ? restart : submitTest}
          disabled={savingRotation}
          aria-describedby={submitted ? undefined : "course-test-answer-progress"}
          className="course-action btn-bouncy"
          data-primary
        >
          {submitted ? t.newTest : t.check}
        </button>
        <Link href={backHref} className="course-action btn-bouncy">
          {t.backToCourse}
        </Link>
      </div>
    </div>
  );
}
