"use client";

import Link from "next/link";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { useReducer, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n/config";
import { fmt, getLiveText, type LiveText } from "@/i18n/live";
import { DEFAULT_SETTINGS, isSyncMode, MODES, teamOf } from "@/lib/live/logic";
import type { LiveMode } from "@/lib/live/types";
import { MODE_ACCENT, OPTION_STYLES } from "./shared";
import { trialText as copy } from "./mode-copy";
import { chestResult, needsChest, play, remaining, ROUNDS, sample, SAMPLE_SECONDS, startPractice, type Practice } from "./mode-practice";
import { Diorama, Treasure } from "./ModeDiorama";
import "./mode-workshop.css";

const tone = (mode: LiveMode) => ({ "--tone": MODE_ACCENT[mode] }) as CSSProperties;

function metric(s: Practice, t: LiveText) {
  const score = `${t.play.points.charAt(0).toUpperCase()}${t.play.points.slice(1)}: ${s.points}`;
  switch (s.mode) {
    case "RACE": return fmt(t.play.toGoal, { n: s.hits, total: ROUNDS });
    case "GOLD": return `${t.play.gold}: ${s.gold}`;
    case "STREAK": return `${fmt(t.play.streak, { n: s.streak })} · ${score}`;
    case "SURVIVAL": return fmt(t.play.livesLeft, { n: remaining(s) });
    case "TEAMS": return `${t.play.teamNames[teamOf(0)]}: ${s.points}`;
    case "QUIZ": return score;
  }
}

function Fraction({ n, d }: { n: number; d: number }) {
  return <span className="mw-fraction">
    {n}/{d}
    <span className="mw-parts" aria-hidden="true">
      {Array.from({ length: d }, (_, i) => <i key={i} data-full={i < n} />)}
    </span>
  </span>;
}

function Trial({ locale, mode, t }: { locale: Locale; mode: LiveMode; t: LiveText }) {
  const [s, dispatch] = useReducer(play, mode, startPractice);
  const firstOption = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const q = sample(s);
  const answered = s.picked !== null;
  const hit = s.picked === q.answer;
  const choosing = needsChest(s);
  const result = s.opened === null ? null : chestResult(s, s.opened);
  const last = s.turn === ROUNDS - 1;
  const description = t.create.modes[mode];
  const points = metric(s, t);

  return (
    <div className="mw-round">
      <div className="mw-scene">
        <Diorama state={s} />
        <div className="mw-hud">
          <span>{copy.example[locale]}</span>
          <strong>{points}</strong>
        </div>
      </div>
      <div className="mw-rule">
        <p>{(isSyncMode(mode) ? copy.together : copy.paced)[locale]}</p>
        <h3 id={`mode-${mode}-title`}>{description.name}</h3>
        <p id={`mode-${mode}-description`}>{description.description}</p>
        {(mode === "QUIZ" || mode === "TEAMS") && (
          <p>{fmt(copy.time[locale], { n: SAMPLE_SECONDS, total: DEFAULT_SETTINGS.seconds })}</p>
        )}
      </div>
      <div className="mw-console">
        <p className="mw-overline">{fmt(t.play.questionOf, { n: s.turn + 1, total: ROUNDS })}</p>
        <h4 id="mw-prompt">{copy.question[locale]}</h4>
        <div className="mw-equation" id="mw-equation">
          <Fraction n={q.n} d={q.d} /> =
          {answered ? <Fraction n={q.answer} d={q.denominator} /> : <span className="mw-unknown">?</span>}
        </div>
        <div className="mw-options" role="group" aria-labelledby="mw-prompt mw-equation">
          {q.options.map((value, i) => {
            const correct = value === q.answer;
            const symbol = answered && correct ? <Check /> : value === s.picked ? <X /> : OPTION_STYLES[i].shape;
            return (
              <button
                key={i} type="button" ref={i === 0 ? firstOption : undefined}
                onClick={() => dispatch({ kind: "answer", value })}
                aria-disabled={answered} tabIndex={answered ? -1 : 0}
                data-outcome={answered ? correct ? "right" : value === s.picked ? "miss" : "other" : undefined}
              >
                <span aria-hidden="true" style={{ color: OPTION_STYLES[i].bg }}>{symbol}</span>
                {value}/{q.denominator}
              </button>
            );
          })}
        </div>
        <div role="status" aria-atomic="true" className="mw-feedback">
          {answered && (
            <>
              <p data-hit={hit}>
                {hit ? t.play.correct : `${t.play.correctAnswer}: ${q.answer}/${q.denominator}`}
                {!choosing && <span> · {points}</span>}
              </p>
              {choosing && <p>{t.play.chestTitle}</p>}
              {result && <p>{result.kind === "steal" ? t.play.nobodyToSteal : result.kind === "lose"
                ? fmt(t.play.lost, { n: Math.abs(result.delta) }) : `+${result.delta} · ${t.play.gold}`}</p>}
              <p className="mw-proof">{q.n} × {q.denominator / q.d} = {q.answer}　{q.d} × {q.denominator / q.d} = {q.denominator}</p>
              {last && !choosing && <p>{copy.correct[locale]}: {s.hits}/{ROUNDS}</p>}
            </>
          )}
        </div>
        {choosing ? (
          <div className="mw-options mw-chests" role="group" aria-label={t.play.chestTitle}>
            {[0, 1, 2].map((index) => (
              <button type="button" key={index} aria-label={`${copy.chest[locale]} ${index + 1}`}
                onClick={() => {
                  dispatch({ kind: "chest", index });
                  requestAnimationFrame(() => nextButton.current?.focus());
                }}>
                <svg viewBox="-20 -18 40 36" aria-hidden="true" shapeRendering="crispEdges"><Treasure open={false} /></svg>
                {index + 1}
              </button>
            ))}
          </div>
        ) : answered && (
          <button ref={nextButton} type="button" className="mw-next" onClick={() => {
            dispatch({ kind: "next" });
            requestAnimationFrame(() => firstOption.current?.focus());
          }}>
            {last ? <><RotateCcw aria-hidden="true" size={18} /> {copy.tryAgain[locale]}</> : <>{t.play.nextQuestion} <ArrowRight aria-hidden="true" size={18} /></>}
          </button>
        )}
      </div>
    </div>
  );
}

export function ModeWorkshop({ locale, roomPath }: { locale: Locale; roomPath: string }) {
  const t = getLiveText(locale);
  const [mode, setMode] = useState<LiveMode>("QUIZ");
  const controls = useRef<(HTMLButtonElement | null)[]>([]);

  function move(e: KeyboardEvent, i: number) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const next = e.key === "Home" ? 0 : e.key === "End" ? MODES.length - 1
      : e.key === "ArrowLeft" ? (i + MODES.length - 1) % MODES.length
        : e.key === "ArrowRight" ? (i + 1) % MODES.length : null;
    if (next === null) return;
    e.preventDefault();
    setMode(MODES[next]);
    controls.current[next]?.focus();
  }

  return (
    <div className="mode-workshop">
      <p className="mw-intro">{copy.intro[locale]}</p>
      <div role="tablist" aria-labelledby="mode-title" className="mw-rack">
        {MODES.map((m, i) => (
          <button key={m} type="button" role="tab" id={`mw-tab-${m}`} aria-controls={`mw-panel-${m}`}
            aria-selected={mode === m} tabIndex={mode === m ? 0 : -1} style={tone(m)}
            ref={(el) => { controls.current[i] = el; }}
            onClick={() => setMode(m)} onKeyDown={(e) => move(e, i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/arena/emblem-${m.toLowerCase()}.webp`} alt="" width={52} height={52} loading="lazy" decoding="async" />
            <span>{t.create.modes[m].name}</span>
          </button>
        ))}
      </div>
      {MODES.map((m) => (
        <div key={m} role="tabpanel" hidden={mode !== m} id={`mw-panel-${m}`} aria-labelledby={`mw-tab-${m}`} style={tone(m)} className="mw-panel">
          {mode === m && <Trial locale={locale} mode={m} t={t} />}
          <div className="mw-launch">
            <Link href={`${roomPath}/nova?mode=${m}`}>
              <span>{t.create.submit}: {t.create.modes[m].name}</span> <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
