"use client";

import Link from "next/link";
import { useEffect, useId, useReducer, useRef, useState } from "react";
import { fmt, type LiveText } from "@/i18n/live";
import type { Locale } from "@/i18n/config";
import type { AnswerResult, ChestOutcome, ChestResult, LiveView } from "@/lib/live/types";
import { forget, liveApi, type Identity } from "./api";
import { errorText } from "./LiveRoom";
import { fromReceipt, fromReveal, recallCards, type RecallCard } from "@/lib/live/round-recall";
import { PrivateRecall } from "./PrivateRecall";
import { RoundStage, type StagePhase } from "./RoundStage";
import { isSyncMode } from "@/lib/live/logic";
import { Countdown, EndsIn, Leaderboard, OptionButton, TEAM_STYLES, TeamScores } from "./shared";
import { ChestClosed, ChestOpen } from "./ChestArt";
import { CourseCompanion,useCompanionController } from "@/components/CourseCompanion";

type Feedback = { choice: number; correct: boolean; correctIndex: number; explanation?: string; chests: number; points: number; question: NonNullable<LiveView["question"]> };

function chestMessage(t: LiveText, r: ChestResult): string {
  const o: ChestOutcome = r.outcome;
  if (o.kind === "gold") return fmt(t.play.youGot, { n: r.gold });
  if (o.kind === "lose") return r.gold === 0 ? t.play.lost.replace("{n}", "0") : fmt(t.play.lost, { n: -r.gold });
  return r.victim ? fmt(t.play.stolen, { n: r.gold, name: r.victim }) : t.play.nobodyToSteal;
}

export function PlayerView({
  locale,
  t,
  view,
  identity,
  serverNow,
}: {
  locale: Locale;
  t: LiveText;
  view: LiveView;
  identity: Identity;
  serverNow: () => number;
}) {
  const me = view.me;
  const companion=useCompanionController();
  const emit=companion.emit;
  const previousStatus=useRef<LiveView["status"]|null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<{ index: number; choice: number } | null>(null);
  const [cards, remember] = useReducer(recallCards, [] as RecallCard[]);
  useEffect(() => {
    const item = fromReveal(view);
    if (item) remember(item);
  }, [view]);
  // Závod/horečka: po odpovědi chvíli držíme starou otázku se zpětnou vazbou, než ukážeme další.
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [chestResult, setChestResult] = useState<{ text: string; kind: ChestOutcome["kind"] } | null>(null);
  const [chestBusy, setChestBusy] = useState(false);
  const [pickedChest, setPickedChest] = useState<number | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const unit = view.mode === "GOLD" ? t.end.gold : view.mode === "RACE" ? t.end.progress : view.mode === "SURVIVAL" ? t.end.lives : t.end.score;
  const question = view.question;
  const quiz = isSyncMode(view.mode);
  const stageHeading = useRef<HTMLHeadingElement>(null);
  const lobbyCard = useRef<HTMLDivElement>(null);
  const questionCard = useRef<HTMLDivElement>(null);
  const interactionOutside = useRef(false);
  const questionProgressId = useId();
  useEffect(() => {
    if (!quiz) return;
    function rememberOrigin(target: EventTarget | null) {
      if (!(target instanceof Node)) return;
      interactionOutside.current = !lobbyCard.current?.contains(target) && !questionCard.current?.contains(target);
    }
    const onInteraction = (event: Event) => rememberOrigin(event.target);
    if (document.activeElement !== document.body) rememberOrigin(document.activeElement);
    document.addEventListener("focusin", onInteraction, true);
    document.addEventListener("pointerdown", onInteraction, true);
    return () => {
      document.removeEventListener("focusin", onInteraction, true);
      document.removeEventListener("pointerdown", onInteraction, true);
    };
  }, [quiz]);
  // Reveal and subsequent polls belong to the same question. They must not
  // interrupt the live feedback or move a pupil back from other controls.
  const stage = view.status === "ENDED" ? "results"
    : view.status === "LOBBY" ? "lobby"
    : quiz && question ? `question:${question.index}`
    : null;
  const previousStage = useRef(stage);
  useEffect(() => {
    if (!quiz || !stage) return;
    const previous = previousStage.current;
    previousStage.current = stage;
    if (stage === previous || stage === "lobby") return;
    if (stage !== "results" && view.status !== "QUESTION") return;
    // Do not move focus when first opening an already-started room.
    if (!previous) return;

    // A disappearing sibling (such as the gesture picker) can leave focus
    // on body too. Check interaction origin as well as the current element.
    if (!document.hasFocus() || interactionOutside.current) return;
    const active = document.activeElement;
    if (active !== document.body && !questionCard.current?.contains(active)) return;
    stageHeading.current?.focus();
  }, [quiz, stage, view.status]);
  // Acknowledgement can arrive before the polling view advances. Keep this
  // question locked in that gap, never guessing the outcome of a synced turn.
  const accepted = question && receipt?.index === question.index ? receipt : null;
  useEffect(()=>{
    const last=previousStatus.current;previousStatus.current=view.status;
    if(view.status==="QUESTION"&&(last==="LOBBY"||last===null))emit("start");
    if(view.status==="REVEAL"&&quiz&&question&&typeof me?.correct==="boolean")emit(me.correct?"correct":"incorrect",`sync:${question.index}`);
    if(view.status==="ENDED"&&last!=="ENDED")emit("complete","room-complete");
  },[view.status,quiz,question?.index,me?.id,me?.correct,me?.lives,emit]);
  const companionView=<CourseCompanion cue={companion.cue} avatarOverride={me?.avatar??null} guestAvatar="robot"/>;
  const teamNames = t.play.teamNames;
  const eliminated = view.mode === "SURVIVAL" && me?.lives === 0;
  const boardProps = { mode: view.mode, rows: view.leaderboard, meId: me?.id, unit, raceTarget: view.settings.raceTarget, lives: view.settings.lives, teamNames };

  async function answer(choice: number) {
    if (sending || !question || accepted || view.status !== "QUESTION") return;
    setSending(true);
    setError(null);
    const r = await liveApi<AnswerResult>(`/rooms/${view.pin}/answer`, { body: { choice }, identity });
    setSending(false);
    if (!r.ok) return setError(r.error);
    setReceipt({ index: question.index, choice });
    if (quiz) return; // výsledek uvidí hráč při odhalení; stav přijde pollingem
    const item = fromReceipt(view, choice, r);
    if (!item) return;
    remember(item);
    if(typeof r.correct==="boolean")emit(r.correct?"correct":"incorrect",`async:${question.index}`);
    setFeedback({
      choice,
      correct: !!r.correct,
      correctIndex: item.correct,
      explanation: r.explanation,
      chests: r.chests ?? 0,
      points: r.points ?? 0,
      question,
    });
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    // Špatná odpověď: krátká pauza. Správná v horečce čeká na výběr truhly, ne na čas.
    if (!(r.correct && (r.chests ?? 0) > 0)) feedbackTimer.current = setTimeout(() => setFeedback(null), r.correct ? 900 : 1800);
  }

  async function pickChest(index: number) {
    if (chestBusy) return;
    setPickedChest(index);
    setChestBusy(true);
    setError(null);
    const r = await liveApi<ChestResult>(`/rooms/${view.pin}/chest`, { body: { index }, identity });
    setChestBusy(false);
    if (!r.ok) {
      setError(r.error);
      setFeedback(null);
      return;
    }
    setChestResult({ text: chestMessage(t, r), kind: r.outcome.kind });
    feedbackTimer.current = setTimeout(() => {
      setChestResult(null);
      setFeedback(null);
    }, 2200);
  }

  const err = error && (
    <p role="alert" className="text-center text-sm font-semibold text-[var(--danger)]">
      {errorText(t, error)}
    </p>
  );

  const hud = (phase: StagePhase) => me && (
    <RoundStage locale={locale} t={t} mode={view.mode} phase={phase} name={me.name}>
        {me.streak >= 2 && <span className="pill accent-fill px-2 py-0.5">🔥 {fmt(t.play.streak, { n: me.streak })}</span>}
        <span className="wrap-anywhere font-mono tabular-nums">
          {view.mode === "GOLD"
            ? `🪙 ${me.gold}`
            : view.mode === "RACE"
              ? `🏁 ${me.progress}/${view.settings.raceTarget}`
              : view.mode === "SURVIVAL"
                ? `${"❤️".repeat(me.lives ?? 0) || "💀"} · ${me.score} ${t.play.points}`
                : `${me.score} ${t.play.points}`}
        </span>
    </RoundStage>
  );
  const teamBanner =
    me?.team !== undefined && view.teams ? (
      <div className="flex flex-col gap-2">
        <p className="text-center text-sm font-bold">
          {t.play.youTeam}: <span style={{ color: TEAM_STYLES[me.team].color }}>{TEAM_STYLES[me.team].shape}</span> {teamNames[me.team]}
        </p>
        <TeamScores teams={view.teams} names={teamNames} meTeam={me.team} />
      </div>
    ) : null;

  // --- Čekárna ---
  if (view.status === "LOBBY") {
    return (
      <div ref={lobbyCard} className="card lr-wait mx-auto flex max-w-md flex-col items-center gap-3 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/arena/emblem-${view.mode.toLowerCase()}.webp`} alt="" width={120} height={120} decoding="async" className="arena-emblem" />
        <p className="refresh-room-pin font-mono font-extrabold" aria-label={view.pin.split("").join(" ")}>{view.pin}</p>
        <h1 className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {view.title}
        </h1>
        <p className="game-instructions text-sm">{t.lobby.waitingHost}</p>
        {me && (
          <p className="text-sm">
            {t.lobby.youAre} <strong>{me.name}</strong> · {t.lobby.players}: {view.counts.players}
          </p>
        )}
        {companionView}
      </div>
    );
  }

  // --- Konec ---
  if (view.status === "ENDED") {
    const top = view.leaderboard[0];
    return (
      <div className="game-result">
        <header className="game-result-hero flex flex-col items-center gap-3 text-center">
          <h1
            ref={quiz ? stageHeading : undefined}
            tabIndex={quiz ? -1 : undefined}
            className={quiz ? "lr-player-heading font-bold" : "font-bold"}
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {t.end.title}
          </h1>
          {top && (
            <p className="text-sm text-[var(--muted)]">
              {t.end.winner}: <strong className="text-[var(--foreground)]">{top.name}</strong>
            </p>
          )}
        </header>
        {(me || view.reward) && (
          <ul className="game-result-stats">
            {me && <li><strong>{fmt(t.end.yourPlace, { n: me.rank })}</strong></li>}
            {view.reward && <li><strong>{fmt(t.end.reward, view.reward)}</strong></li>}
          </ul>
        )}
        <div className="game-result-actions justify-center">
          <Link
            href={`/${locale}/hrat-spolecne`}
            onClick={() => forget(view.pin)}
            className="btn-bouncy game-result-primary font-bold"
          >
            {t.end.playAgain}
          </Link>
        </div>
        {companionView}
        <PrivateRecall key={cards.length} locale={locale} t={t} cards={cards} />
        <div className="card p-5">
          <Leaderboard {...boardProps} limit={10} />
        </div>
        {view.teams && (
          <div className="card flex flex-col gap-2 p-5">
            {view.teams[0].score !== view.teams[1].score && (
              <p className="text-center text-lg font-bold">{fmt(t.play.teamWins, { name: teamNames[view.teams[0].score > view.teams[1].score ? 0 : 1] })}</p>
            )}
            <TeamScores teams={view.teams} names={teamNames} meTeam={me?.team} />
          </div>
        )}
      </div>
    );
  }

  // --- Klasický kvíz ---
  if (quiz && question) {
    const reveal = view.status === "REVEAL";
    const chosen = me?.choice ?? (reveal ? null : accepted?.choice ?? null);
    const gotRight = me?.correct === true;
    const correctAnswer = reveal && !gotRight && question.correctIndex != null ? question.options[question.correctIndex] : undefined;
    const waiting = !reveal && (me?.answeredCurrent || !!accepted);
    const phase: StagePhase = reveal
      ? chosen === null ? (eliminated ? "watch" : "skip") : gotRight ? "correct" : "miss"
      : eliminated ? "watch" : waiting ? "locked" : sending ? "sending" : "open";
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {hud(phase)}
        {eliminated && (
          <div role="status" className="card p-4 text-center">
            <p className="text-lg font-extrabold">💀 {t.play.eliminated}</p>
            <p className="text-sm text-[var(--muted)]">{t.play.spectating}</p>
          </div>
        )}
        <div ref={questionCard} className="card refresh-game-question flex flex-col gap-4 p-4 sm:p-5">
          <span id={questionProgressId} className="text-sm font-semibold text-[var(--muted)]">{fmt(t.play.questionOf, { n: question.index + 1, total: view.total })}</span>
          <h1
            key={question.index}
            ref={stageHeading}
            tabIndex={-1}
            aria-describedby={questionProgressId}
            className="lr-player-heading refresh-game-prompt text-xl font-bold sm:text-2xl"
          >
            {question.prompt}
          </h1>
          {!reveal && question.startedAt !== null && question.seconds !== null && <Countdown startedAt={question.startedAt} seconds={question.seconds} now={serverNow} label={t.play.timeLeft} />}
          <div className="lr-options">
            {question.options.map((o, i) => (
              <OptionButton
                key={i}
                index={i}
                label={o}
                onClick={() => answer(i)}
                disabled={sending || waiting || reveal || eliminated}
                state={reveal ? (i === question.correctIndex ? "correct" : i === chosen ? "wrong" : "dim") : chosen === i ? "chosen" : chosen !== null ? "dim" : null}
              />
            ))}
          </div>
          {/* Keep the live region mounted before the first status update. */}
          <div role="status" aria-atomic="true" className={reveal || waiting ? undefined : "absolute"}>
            {waiting && <p className="text-center font-semibold text-[var(--muted)]">{t.play.waitingOthers}</p>}
            {reveal && (
              <div className="lr-feedback flex flex-col items-center gap-1 p-3 text-center" data-correct={gotRight}>
                <p className="text-xl font-extrabold">{chosen === null ? t.play.timeUp : gotRight ? t.play.correct : t.play.wrong}</p>
                {gotRight && me && <p className="font-mono font-bold">+{me.lastPoints}</p>}
                {correctAnswer && (
                  <p className="type-ui min-w-0 max-w-full wrap-anywhere">
                    <strong>{t.play.correctAnswer}:</strong> {correctAnswer}
                  </p>
                )}
                {question.explanation && <p className="text-sm">{question.explanation}</p>}
              </div>
            )}
          </div>
        </div>
        {err}
        {companionView}
        {teamBanner}
        {reveal && (
          <div className="card p-5">
            {me && <p className="mb-2 font-bold">{fmt(t.play.rank, { n: me.rank })}</p>}
            <Leaderboard {...boardProps} limit={view.mode === "SURVIVAL" ? 10 : 5} />
          </div>
        )}
      </div>
    );
  }

  // --- Závod a Zlatá horečka ---
  const shown = feedback?.question ?? question;
  if (!shown) return <p className="text-center text-[var(--muted)]">{t.create.loading}</p>;
  const needChest = view.mode === "GOLD" && ((me?.chests ?? 0) > 0 || (feedback?.chests ?? 0) > 0) && !chestResult;
  const locked = !!feedback || sending || !!accepted || (me?.chests ?? 0) > 0;
  const phase: StagePhase = needChest ? "chest" : feedback ? (feedback.correct ? "correct" : "miss")
    : sending ? "sending" : accepted ? "locked" : "open";

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {hud(phase)}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">{view.mode === "RACE" ? t.play.race : view.mode === "STREAK" ? t.play.streakMode : t.play.gold}</span>
        {view.endsAt && <EndsIn endsAt={view.endsAt} now={serverNow} label={t.play.timeLeft} />}
      </div>
      {view.mode === "STREAK" && <p className="text-sm text-[var(--muted)]">{t.play.streakHint}</p>}
      {view.mode === "RACE" && me && (
        <div className="lr-track">
          <div className="lr-fill" style={{ transform: `scaleX(${Math.min(1, me.progress / view.settings.raceTarget)})` }} />
        </div>
      )}

      {needChest ? (
        <section aria-labelledby="chest-title" className="card refresh-chest-stage flex flex-col items-center gap-3 p-3 text-center sm:gap-5 sm:p-6">
          <h2 id="chest-title" className="text-xl font-extrabold">{t.play.chestTitle}</h2>
          <div className="grid w-full grid-cols-3 gap-1.5 sm:gap-3">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => pickChest(i)}
                disabled={chestBusy}
                data-picking={chestBusy && pickedChest === i}
                className="refresh-chest-choice grid min-h-14 min-w-0 place-items-center rounded-xl border border-[#bc854a]/50 bg-[#422c3c] p-1 transition-[background-color,border-color,transform] hover:border-[#ffd474] hover:bg-[#56364a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd474] active:scale-95 disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100 sm:p-3"
                aria-label={`${t.play.chestTitle} ${i + 1}`}
              >
                <ChestClosed className="h-auto w-full max-w-40" />
              </button>
            ))}
          </div>
        </section>
      ) : chestResult ? (
        <div role="status" className="card refresh-chest-result flex flex-col items-center gap-3 p-4 text-center sm:p-8">
          <ChestOpen kind={chestResult.kind} className="h-auto w-36 sm:w-48" />
          <p className="text-xl font-extrabold">{chestResult.text}</p>
        </div>
      ) : (
        <div className="card refresh-game-question flex flex-col gap-4 p-4 sm:p-5">
          <h1 className="refresh-game-prompt text-xl font-bold sm:text-2xl">
            {shown.prompt}
          </h1>
          <div className="lr-options">
            {shown.options.map((o, i) => (
              <OptionButton
                key={i}
                index={i}
                label={o}
                onClick={() => answer(i)}
                disabled={locked}
                state={feedback ? (i === feedback.correctIndex ? "correct" : i === feedback.choice ? "wrong" : "dim") : null}
              />
            ))}
          </div>
          {feedback && (
            <div role="status" className="lr-feedback p-3 text-center" data-correct={feedback.correct}>
              <p className="text-lg font-extrabold">
                {feedback.correct ? t.play.correct : t.play.wrong}
                {view.mode === "STREAK" && feedback.correct && ` +${feedback.points}`}
              </p>
              {feedback.explanation && <p className="text-sm">{feedback.explanation}</p>}
            </div>
          )}
        </div>
      )}
      {err}
      {companionView}
      <div className="card p-4">
        <Leaderboard {...boardProps} limit={5} />
      </div>
    </div>
  );
}
