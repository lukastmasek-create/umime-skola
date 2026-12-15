"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Podium } from "@/components/Podium";
import { Avatar } from "@/components/Avatar";
import { fmt, type LiveText } from "@/i18n/live";
import { tr8, type Locale } from "@/i18n/config";
import type { LiveView } from "@/lib/live/types";
import { liveApi, type Identity } from "./api";
import { errorText } from "./LiveRoom";
import { isSyncMode } from "@/lib/live/logic";
import { Countdown, EndsIn, Leaderboard, OptionButton, TeamScores } from "./shared";

const lockLabel = tr8("Zamknout připojování", "Lock joining", "Beitritt sperren", "Закрыть вход", "Закрити вхід", "参加をロック", "Cerrar el acceso", "Fermer les inscriptions");
const unlockLabel = tr8("Povolit připojování", "Allow joining", "Beitritt erlauben", "Открыть вход", "Відкрити вхід", "参加を許可", "Permitir el acceso", "Ouvrir les inscriptions");
const manualCopyLabel = tr8(
  "Odkaz ke hře. Zkopírujte ho ručně.",
  "Game link. Copy it manually.",
  "Spiellink. Kopiere ihn manuell.",
  "Ссылка на игру. Скопируйте её вручную.",
  "Посилання на гру. Скопіюйте його вручну.",
  "ゲームのリンクです。手動でコピーしてください。",
  "Enlace del juego. Cópialo manualmente.",
  "Lien du jeu. Copiez-le manuellement.",
);

export function HostView({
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = view.settings.joinLocked === true;
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const latestCopy = useRef(0);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    latestCopy.current++;
    if (copyTimer.current !== null) clearTimeout(copyTimer.current);
  }, []);
  const copied = copyState === "copied";
  const showCopyFallback = copyState === "manual";
  const copyFallback = useExitPresence(showCopyFallback ? true : null);
  const unit = view.mode === "GOLD" ? t.end.gold : view.mode === "RACE" ? t.end.progress : view.mode === "SURVIVAL" ? t.end.lives : t.end.score;
  const teamNames = t.play.teamNames;
  const teams = view.teams && <TeamScores teams={view.teams} names={teamNames} />;
  const boardProps = { mode: view.mode, rows: view.leaderboard, unit, raceTarget: view.settings.raceTarget, lives: view.settings.lives, teamNames };

  async function control(action: "next" | "end" | "lock" | "unlock" | "companion-on" | "companion-off") {
    if (action === "end" && !window.confirm(t.play.confirmEnd)) return;
    setBusy(true);
    const r = await liveApi(`/rooms/${view.pin}/control`, { body: { action }, identity });
    setBusy(false);
    setError(r.ok ? null : r.error);
  }

  const joinUrl = typeof window !== "undefined" ? `${window.location.origin}/${locale}/hrat-spolecne/${view.pin}` : "";
  async function copyJoinLink() {
    const attempt = ++latestCopy.current;
    try {
      await navigator.clipboard.writeText(joinUrl);
      if (attempt !== latestCopy.current) return;
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
      setCopyState("copied");
      copyTimer.current = setTimeout(() => {
        copyTimer.current = null;
        setCopyState("idle");
      }, 1500);
    } catch {
      if (attempt !== latestCopy.current) return;
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
      copyTimer.current = null;
      setCopyState("manual");
    }
  }

  const modeName = t.create.modes[view.mode].name;

  const header = (
    <div className="lr-host-bar flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex-[1_1_14rem]">
        <h1 className="text-xl font-bold sm:text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
          {view.title}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {modeName} · {t.lobby.players}: {view.counts.players}
        </p>
      </div>
      <div className="lr-tools flex flex-wrap items-center gap-2">
        <span className="pill bg-[var(--surface)] px-3 py-1 font-mono text-sm">{view.pin}</span>
        <button type="button" aria-pressed={view.settings.companionGesturesEnabled!==false} disabled={busy} onClick={()=>void control(view.settings.companionGesturesEnabled===false?"companion-on":"companion-off")} className="btn-bouncy bg-[var(--surface)] px-3 py-1.5 text-sm font-bold">{view.settings.companionGesturesEnabled===false?(locale==="cs"?"Povolit gesta postav":"Enable character gestures"):(locale==="cs"?"Vypnout gesta postav":"Disable character gestures")}</button>
        {view.status !== "ENDED" && view.status !== "LOBBY" && (
          <button type="button" onClick={() => control("end")} disabled={busy} className="btn-bouncy bg-[var(--surface)] px-3 py-1.5 text-sm font-bold">
            {t.play.endGame}
          </button>
        )}
      </div>
    </div>
  );

  const err = error && (
    <p role="alert" className="mb-3 text-sm font-semibold text-[var(--danger)]">
      {errorText(t, error)}
    </p>
  );

  // --- Čekárna ---
  if (view.status === "LOBBY") {
    return (
      <div className="refresh-host-lobby">
        <div className="card refresh-host-invite flex flex-col items-center gap-3 p-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/arena/emblem-${view.mode.toLowerCase()}.webp`} alt="" width={120} height={120} decoding="async" className="arena-emblem" />
          <p className="text-sm font-semibold text-[var(--muted)]">{fmt(t.lobby.share, { site: typeof window !== "undefined" ? window.location.host : "" })}</p>
          <p className="refresh-room-pin font-mono font-extrabold" aria-label={view.pin.split("").join(" ")}>
            {view.pin}
          </p>
          {joinUrl && (
            <a href={joinUrl} className="refresh-room-qr" aria-label={t.join.title}>
              <QRCodeSVG value={joinUrl} title={t.join.title} size={112} marginSize={4} level="M" />
            </a>
          )}
          <button
            type="button"
            className="btn-bouncy btn-secondary min-h-11 px-4 text-sm font-bold"
            onClick={copyJoinLink}
          >
            {copied ? t.lobby.copied : t.lobby.copyLink}
          </button>
          <p role="status" className="sr-only">
            {copied ? t.lobby.copied : showCopyFallback ? manualCopyLabel[locale] : ""}
          </p>
          {copyFallback.value && (
            <label {...copyFallback.exitProps} className="grid w-full min-w-0 max-w-sm gap-2 text-left text-sm font-semibold [overflow-wrap:anywhere]">
              {manualCopyLabel[locale]}
              <textarea
                rows={4}
                readOnly
                spellCheck={false}
                value={joinUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-11 w-full min-w-0 rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] p-3 font-mono text-base focus-visible:outline-2 focus-visible:outline-offset-2"
              />
            </label>
          )}
          <p className="text-sm text-[var(--muted)]">
            {view.title} · {modeName} · {fmt(t.lobby.questions, { n: view.total })}
          </p>
        </div>
        <div className="card refresh-host-roster flex flex-col gap-4 p-5">
          <h2 className="text-lg font-bold">
            {t.lobby.players} ({view.counts.players})
          </h2>
          {view.leaderboard.length === 0 ? (
            <p className="text-[var(--muted)]">{t.lobby.waiting}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {view.leaderboard.map((p) => (
                <li key={p.id} className="lr-participant">
                  <Avatar id={p.avatar} size={30} /><span>{p.name}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto grid gap-3">
            {err}
            <button type="button" aria-pressed={view.settings.companionGesturesEnabled!==false} disabled={busy} onClick={()=>void control(view.settings.companionGesturesEnabled===false?"companion-on":"companion-off")} className="btn-bouncy btn-secondary min-h-11 px-4 text-sm font-bold">{view.settings.companionGesturesEnabled===false?(locale==="cs"?"Povolit gesta postav":"Enable character gestures"):(locale==="cs"?"Vypnout gesta postav":"Disable character gestures")}</button>
            <button type="button" disabled={busy} onClick={() => control(locked ? "unlock" : "lock")} className="btn-bouncy btn-secondary min-h-11 px-4 text-sm font-bold">
              {locked ? unlockLabel[locale] : lockLabel[locale]}
            </button>
            <button type="button" onClick={() => control("next")} disabled={busy || view.counts.players === 0} className="btn-bouncy btn-primary btn-lg disabled:opacity-50">
              <span aria-hidden>▶ </span>{t.lobby.start}
            </button>
            {view.counts.players === 0 && <p className="text-center text-sm text-[var(--muted)]">{t.lobby.needPlayers}</p>}
          </div>
        </div>
      </div>
    );
  }

  // --- Konec ---
  if (view.status === "ENDED") {
    const top = view.leaderboard.slice(0, 3);
    return (
      <div className="game-result">
        {header}
        <header className="game-result-hero flex flex-col items-center gap-3 text-center">
          <h2 className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            {t.end.title}
          </h2>
          {top[0] && (
            <p className="text-lg">
              {t.end.winner}: <strong>{top[0].name}</strong>
            </p>
          )}
          {top.length > 0 && (
            <div className="lr-podium" aria-hidden="true">
              <Podium players={top} anonymous="" />
            </div>
          )}
        </header>
        <div className="game-result-actions justify-center">
          <Link href={`/${locale}/hrat-spolecne/nova`} className="btn-bouncy game-result-primary font-bold">
            {t.end.newGame}
          </Link>
        </div>
        {view.teams && (
          <div className="card flex flex-col gap-2 p-5">
            {view.teams[0].score !== view.teams[1].score && (
              <p className="text-center text-lg font-bold">{fmt(t.play.teamWins, { name: teamNames[view.teams[0].score > view.teams[1].score ? 0 : 1] })}</p>
            )}
            {teams}
          </div>
        )}
        <div className="card p-5">
          <Leaderboard {...boardProps} />
        </div>
      </div>
    );
  }

  // --- Klasický kvíz ---
  if (isSyncMode(view.mode) && view.question) {
    const q = view.question;
    const reveal = view.status === "REVEAL";
    const last = q.index + 1 >= view.total;
    return (
      <div className="lr-host flex flex-col gap-4">
        {header}
        <div className="card refresh-game-question flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--muted)]">
            <span>{fmt(t.play.questionOf, { n: q.index + 1, total: view.total })}</span>
            <span>{fmt(t.play.answered, { n: view.counts.answered, total: view.counts.players })}</span>
          </div>
          <h2 className="refresh-game-prompt text-xl font-bold sm:text-2xl">
            {q.prompt}
          </h2>
          {!reveal && q.startedAt !== null && q.seconds !== null && <Countdown startedAt={q.startedAt} seconds={q.seconds} now={serverNow} label={t.play.timeLeft} />}
          <div className="lr-options">
            {q.options.map((o, i) => (
              <OptionButton
                key={i}
                index={i}
                label={o}
                disabled
                count={reveal ? view.distribution?.[i] : undefined}
                state={reveal ? (i === q.correctIndex ? "correct" : "dim") : null}
              />
            ))}
          </div>
          {reveal && q.explanation && <p className="lr-feedback p-3 text-sm">{q.explanation}</p>}
        </div>
        {err}
        <button type="button" onClick={() => control("next")} disabled={busy} className="btn-bouncy btn-primary btn-lg self-center">
          {reveal ? (last ? t.play.finish : t.play.nextQuestion) : t.play.showAnswer}
        </button>
        {teams && <div className="card p-5">{teams}</div>}
        {reveal && (
          <div className="card p-5">
            <h3 className="mb-2 font-bold">{t.lobby.players}</h3>
            <Leaderboard {...boardProps} limit={view.mode === "SURVIVAL" ? undefined : 5} />
          </div>
        )}
      </div>
    );
  }

  // --- Závod, Zlatá horečka a Série: učitel sleduje průběh ---
  return (
    <div className="lr-host flex flex-col gap-4">
      {header}
      <div className="card flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{view.mode === "RACE" ? t.play.race : view.mode === "STREAK" ? t.play.streakMode : t.play.gold}</h2>
          {view.endsAt && <EndsIn endsAt={view.endsAt} now={serverNow} label={t.play.timeLeft} />}
        </div>
        {view.mode === "RACE" && <p className="text-sm text-[var(--muted)]">🏁 {view.settings.raceTarget}</p>}
        {view.mode === "STREAK" && <p className="text-sm text-[var(--muted)]">{t.play.streakHint}</p>}
        <Leaderboard {...boardProps} />
      </div>
      {err}
    </div>
  );
}
