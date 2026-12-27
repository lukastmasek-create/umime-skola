"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import { useCallback,useEffect,useRef,useState } from "react";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";
import {CompanionLoading} from "@/components/CompanionMoments";
import Link from "next/link";
import { fill } from "@/i18n/profile";
import { getReviewText, reviewPaths } from "@/i18n/review";
import { siteSearch } from "@/i18n/site-search";
import { DailyRecap } from "@/components/DailyChallenges";
import { CompletionJourney } from "@/components/CompletionJourney";
import { tr8, type Locale } from "@/i18n/config";
import { StudyChoices, StudyProgress } from "./StudyChoices";

const RETRY = tr8("Zkusit znovu", "Try again", "Erneut versuchen", "Попробовать снова", "Спробувати ще раз", "もう一度試す", "Volver a intentar", "Réessayer");
const RETRYING = tr8("Načítám opakování…", "Loading review…", "Wiederholung wird geladen…", "Загружаем повторение…", "Завантажуємо повторення…", "復習を読み込んでいます…", "Cargando repaso…", "Chargement de la révision…");

type Question = {
  id: string;
  prompt: string;
  answers: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
  courseTitle: string;
  courseHref: string;
};

type Load = { state: "loading" } | { state: "guest" } | { state: "error" } | { state: "ready"; due: number; questions: Question[] };

const normalize = (value: string) => value.trim().toLowerCase();

function judge(q: Question, typed: string[], choice: number | null) {
  return q.answers.length > 0
    ? q.answers.every((a, i) => normalize(typed[i] ?? "") === normalize(a))
    : choice === q.correctIndex;
}

// Opakování otázek, které hráč dřív zkazil: po jedné, s okamžitou kontrolou.
export function ReviewRunner({ locale, courseId, onViewerStatus }: {
  locale: Locale;
  courseId?: string;
  onViewerStatus?: (signedIn: boolean) => void;
}) {
  const t = getReviewText(locale);
  const {cue,emit}=useCompanionController();
  const submitted=useRef<string|null>(null);
  const reviewStep = useRef<HTMLHeadingElement>(null);
  const moveReviewFocus = useRef(false);
  const retryButton = useRef<HTMLButtonElement>(null);
  const guestPrompt = useRef<HTMLParagraphElement>(null);
  const restoreRetryFocus = useRef(false);
  const [retrying, setRetrying] = useState(false);
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState<string[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const [xp, setXp] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!moveReviewFocus.current || !reviewStep.current) return;
    moveReviewFocus.current = false;
    reviewStep.current.focus();
  }, [checked, index, finished]);

  useEffect(() => {
    if (!restoreRetryFocus.current) return;
    restoreRetryFocus.current = false;
    (load.state === "guest" ? guestPrompt.current : reviewStep.current)?.focus();
  }, [load.state]);

  useEffect(() => {
    const controller = new AbortController();
    const settle = (next: Load) => {
      if (controller.signal.aborted) return;
      if (next.state !== "error" && retryButton.current && document.activeElement === retryButton.current) {
        restoreRetryFocus.current = true;
      }
      setRetrying(false);
      setLoad(next);
    };
    const cancel = deferInitialRead(async () => {
      try {
        const url = courseId ? `/api/opakovani?course=${encodeURIComponent(courseId)}` : "/api/opakovani";
        const response = await fetch(url, { signal: controller.signal });
        const d = await response.json();
        if (controller.signal.aborted) return;
        if (typeof d.loggedIn === "boolean") onViewerStatus?.(d.loggedIn);
        if (d.loggedIn === false) settle({ state: "guest" });
        else if (!response.ok || d.error) settle({ state: "error" });
        else settle({ state: "ready", due: d.due, questions: d.questions });
      } catch {
        settle({ state: "error" });
      }
    });
    return () => {
      cancel();
      controller.abort();
    };
  }, [round, courseId, onViewerStatus]);

  function restart() {
    submitted.current=null;
    setLoad({ state: "loading" });
    setIndex(0);
    setTyped([]);
    setChoice(null);
    setChecked(null);
    setResults([]);
    setFinished(false);
    setXp(0);
    setRound((r) => r + 1);
  }

  // Enter zkontroluje odpověď, jakmile je vybraná (nebo vyplněná). Hook musí být před ranými návraty.
  const currentQ = load.state === "ready" ? load.questions[index] : undefined;
  const currentTyped = !!currentQ && currentQ.answers.length > 0;
  const canCheck =
    !!currentQ &&
    checked === null &&
    !finished &&
    (currentTyped ? currentQ.answers.every((_, i) => (typed[i] ?? "").trim() !== "") : choice !== null);

  const ready=load.state==="ready"&&load.questions.length>0;
  useEffect(()=>{if(ready)emit("start",`review-start:${courseId??"all"}:${round}`);},[ready,courseId,round,emit]);
  const check=useCallback(()=>{
    if(!canCheck||!currentQ)return;
    const key=`review:${courseId??"all"}:${round}:${index}:${currentQ.id}`;
    if(submitted.current===key)return;
    submitted.current=key;
    const ok=judge(currentQ,typed,choice);
    moveReviewFocus.current = true;
    setChecked(ok);
    setResults(r=>[...r,{id:currentQ.id,correct:ok}]);
    emit(ok?"correct":"incorrect",key);
  },[canCheck,currentQ,courseId,round,index,typed,choice,emit]);
  useEffect(() => {
    if (!canCheck || !currentQ) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.defaultPrevented) return;
      const target=e.target;
      if(target instanceof HTMLElement&&target.closest("button,a,select,[role=button]"))return;
      e.preventDefault();check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canCheck, currentQ, check]);

  if (load.state === "loading") return <div className="practice-card practice-loading"><CompanionLoading locale={locale}/></div>;
  if (load.state === "error") {
    return (
      <div className="study-panel flex flex-col items-start gap-3">
        <p role="alert" className="text-[var(--muted)]" hidden={retrying}>{t.loadError}</p>
        <p role="status" className="text-[var(--muted)]" hidden={!retrying}>{RETRYING[locale]}</p>
        <button
          ref={retryButton}
          type="button"
          className="course-action"
          data-primary
          aria-disabled={retrying || undefined}
          onClick={() => {
            if (retrying) return;
            setRetrying(true);
            setRound((r) => r + 1);
          }}
        >
          {RETRY[locale]}
        </button>
      </div>
    );
  }
  if (load.state === "guest") {
    return (
      <div className="study-panel flex flex-col items-start gap-3">
        <p ref={guestPrompt} tabIndex={-1} className="login-prompt-text scroll-mt-24">{t.loginNeeded}</p>
        <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
          {t.login}
        </Link>
      </div>
    );
  }

  const { questions, due } = load;
  if (questions.length === 0) {
    return (
      <div className="study-panel flex flex-col items-start gap-2">
        <h2 ref={reviewStep} tabIndex={-1} className="type-h3 scroll-mt-24">
          {courseId ? reviewPaths.courseEmpty[locale] : t.nothingDue}
        </h2>
        {!courseId && <p className="practice-panel-description">{t.nothingDueHint}</p>}
        <Link
          href={`/${locale}/kurzy`}
          className="course-action"
          data-primary
        >
          {siteSearch.browseCourses[locale]}
        </Link>
      </div>
    );
  }

  async function finish(all: { id: string; correct: boolean }[]) {
    setFinished(true);
    emit("complete",`review-complete:${courseId??"all"}:${round}`);
    const correct = all.filter((r) => r.correct).length;
    try {
      await fetch("/api/opakovani", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results: all }),
      });
      if (correct > 0) {
        const res = await fetch("/api/xp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source: "test", amount: correct * 5 }),
        });
        const data = await res.json();
        if (res.ok && data.gained > 0) setXp(data.gained);
      }
    } catch {
      // bez spojení se výsledek jen neuloží
    }
  }

  if (finished) {
    const correct = results.filter((r) => r.correct).length;
    return (
      <div className="practice-stack study-results">
        <div className="study-panel study-summary flex flex-col items-center gap-2 text-center">
          <h2 ref={reviewStep} tabIndex={-1} className="type-h2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring,var(--brand-500))] scroll-mt-24 text-[var(--info-text)]">
            {fill(t.summary, `${correct} / ${results.length}`)}
          </h2>
          {!courseId && <p className="text-sm text-[var(--muted)]">{t.summaryHint}</p>}
          <CompletionJourney locale={locale} xp={xp} levelComplete={correct === results.length} />
          <div className="companion-inline-slot center"><CourseCompanion cue={cue} locale={locale}/></div>
        </div>
        <DailyRecap locale={locale} refreshKey={xp} />
        {due > questions.length && (
          <button type="button" onClick={restart} className="course-action justify-self-start" data-primary>
            {courseId ? reviewPaths.courseAgain[locale] : t.again}
          </button>
        )}
      </div>
    );
  }

  const q = questions[index];
  const gaps = q.prompt.split("___");
  const isTyped = q.answers.length > 0;
  const answered = checked !== null;
  const last = index + 1 >= questions.length;

  function next() {
    moveReviewFocus.current = true;
    if (last) {
      finish(results);
      return;
    }
    setIndex(index + 1);
    setTyped([]);
    setChoice(null);
    setChecked(null);
  }

  return (
    <div className="study-panel study-review practice-stack">
      <div className="study-stats">
        <h2 ref={answered ? undefined : reviewStep} tabIndex={-1} className="study-label scroll-mt-24">
          {t.question} {index + 1} / {questions.length}
        </h2>
        <span className="text-[var(--muted)]">{fill(courseId ? reviewPaths.courseCount[locale] : t.dueCount, due)}</span>
        <StudyProgress complete={index + Number(answered)} total={questions.length} />
      </div>
      <p className="text-xs text-[var(--muted)]">{q.courseTitle}</p>

      {isTyped ? (
        <p className="practice-review-prompt study-prompt">
          {gaps.map((part, i) => (
            <span key={i} className="whitespace-pre-wrap">
              {part}
              {i < gaps.length - 1 && (answered ? (
                <span className="study-response">{typed[i]}</span>
              ) : (
                <input
                  value={typed[i] ?? ""}
                  onChange={(e) =>
                    setTyped((prev) => {
                      const nextTyped = [...prev];
                      nextTyped[i] = e.target.value;
                      return nextTyped;
                    })
                  }
                  maxLength={24}
                  aria-label={`${t.question} ${index + 1}${q.answers.length > 1 ? `, ${i + 1} / ${q.answers.length}` : ""}`}
                  autoComplete="off"
                  spellCheck={false}
                  style={{ width: `${Math.max(3, (q.answers[i]?.length ?? 1) + 2)}ch` }}
                />
              ))}
            </span>
          ))}
        </p>
      ) : (
        <>
          <p className="practice-review-prompt study-prompt">{q.prompt}</p>
          <StudyChoices options={q.options} picked={choice} answer={q.correctIndex} checked={answered} onPick={setChoice} />
        </>
      )}

      {answered && (
        <div className="study-feedback type-ui" data-correct={checked || undefined}>
          <h2 ref={reviewStep} tabIndex={-1} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring,var(--brand-500))] scroll-mt-24 mb-1 font-bold">{checked ? t.correct : t.wrong}</h2>
          <p className="mb-1">
            <span className="font-semibold">{t.correctAnswer}:</span>{" "}
            {isTyped ? gaps.reduce((text, part, i) => text + part + (q.answers[i] ?? ""), "") : q.options[q.correctIndex]}
          </p>
          <p className="text-[var(--muted)]">
            <span className="font-semibold">{t.why}:</span> {q.explanation}
          </p>
          <Link href={`/${locale}/kurzy/${q.courseHref}`} className="course-action mt-2">
            {t.openCourse}
          </Link>
        </div>
      )}

      <div>
        {!answered ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={check}
              disabled={isTyped ? q.answers.some((_, i) => !(typed[i] ?? "").trim()) : choice === null}
              className="course-action"
              data-primary
            >
              {t.check}
            </button>
            <kbd className="study-enter">Enter</kbd>
          </div>
        ) : (
          <button type="button" onClick={next} className="course-action" data-primary>
            {last ? t.finish : t.next}
          </button>
        )}
      </div>
      <div className="companion-inline-slot"><CourseCompanion cue={cue} locale={locale}/></div>
    </div>
  );
}
