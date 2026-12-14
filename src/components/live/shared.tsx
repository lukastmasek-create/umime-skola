"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Avatar } from "@/components/Avatar";
import { livesLeft } from "@/lib/live/logic";
import type { LiveMode, PlayerRow } from "@/lib/live/types";

// Čtyři barvy a tvary možností jako v kvízech: poznají se i bez barev.
export const OPTION_STYLES = [
  { bg: "#ff5a3c", fg: "#16132b", shape: "▲" },
  { bg: "#29a3ff", fg: "#10213a", shape: "◆" },
  { bg: "#ffc933", fg: "#16132b", shape: "●" },
  { bg: "#17a864", fg: "#16132b", shape: "■" },
] as const;

export function OptionButton({
  index,
  label,
  onClick,
  disabled,
  state,
  count,
}: {
  index: number;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Při odhalení: správná možnost zůstane svítit, ostatní zbledne. */
  state?: "correct" | "wrong" | "chosen" | "dim" | null;
  count?: number;
}) {
  const s = OPTION_STYLES[index % 4];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === "chosen"}
      data-answer-state={state ?? undefined}
      className="refresh-game-option"
      style={{ "--lr-option": s.bg } as CSSProperties}
    >
      <span className="lr-symbol" aria-hidden>{s.shape}</span>
      <span className="lr-option-text">{label}</span>
      {(state === "correct" || state === "wrong" || typeof count === "number") && (
        <span className="lr-mark">
          {state === "correct" && <span aria-hidden>✓</span>}
          {state === "wrong" && <span aria-hidden>✕</span>}
          {typeof count === "number" && <span>{count}</span>}
        </span>
      )}
    </button>
  );
}

/** Odpočet s ubývajícím pruhem; čas serveru dostává funkcí, aby se hodiny prohlížeče nemusely shodovat. */
export function Countdown({ startedAt, seconds, now, label }: { startedAt: number; seconds: number; now: () => number; label?: string }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), 100);
    return () => clearInterval(id);
  }, []);
  void t;
  const left = Math.max(0, startedAt + seconds * 1000 - now());
  const pct = Math.min(100, (left / (seconds * 1000)) * 100);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div className="lr-track flex-[1_1_6rem]" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={Math.ceil(left / 1000)}>
        <div className="lr-fill" style={{ transform: `scaleX(${pct / 100})`, background: pct > 30 ? "var(--accent-green)" : "var(--accent-500)" }} />
      </div>
      <span className="ms-auto min-w-0 text-end font-mono text-lg font-extrabold tabular-nums wrap-anywhere">
        {label ? `${label} ` : ""}
        {Math.ceil(left / 1000)}
      </span>
    </div>
  );
}

export function EndsIn({ endsAt, now, label }: { endsAt: number; now: () => number; label: string }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), 500);
    return () => clearInterval(id);
  }, []);
  void t;
  const left = Math.max(0, Math.ceil((endsAt - now()) / 1000));
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, "0");
  return (
    <span className="pill tabular-nums accent-fill px-3 py-1 text-sm">
      {label} {m}:{s}
    </span>
  );
}

export function metricOf(mode: LiveMode, p: PlayerRow, lives = 0): number {
  return mode === "GOLD" ? p.gold : mode === "RACE" ? p.progress : mode === "SURVIVAL" ? livesLeft(lives, p.progress) : p.score;
}

// Barvy týmů se liší i tvarem, aby se daly rozeznat bez barev.
export const TEAM_STYLES = [
  { color: "#ff5a3c", shape: "▲" },
  { color: "#29a3ff", shape: "●" },
] as const;

/** Součty bodů obou týmů jako dva pruhy. */
export function TeamScores({ teams, names, meTeam }: { teams: { score: number; players: number }[]; names: [string, string]; meTeam?: 0 | 1 }) {
  const max = Math.max(1, ...teams.map((x) => x.score));
  return (
    <div className="flex flex-col gap-2">
      {teams.map((team, i) => (
        <div key={i} className={`lr-team relative overflow-hidden border-2 px-3 py-2 ${meTeam === i ? "border-[var(--foreground)]" : "border-[var(--border-soft)]"} bg-[var(--surface)]`}>
          <span aria-hidden className="lr-fill absolute inset-0 opacity-20" style={{ transform: `scaleX(${team.score / max})`, background: TEAM_STYLES[i].color }} />
          <span className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-bold">
            <span>
              <span aria-hidden style={{ color: TEAM_STYLES[i].color }}>{TEAM_STYLES[i].shape}</span> {names[i]} <span className="text-xs font-semibold text-[var(--muted)]">({team.players})</span>
            </span>
            <span className="font-mono text-lg font-extrabold tabular-nums">{team.score}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function Leaderboard({
  mode,
  rows,
  meId,
  limit,
  raceTarget,
  lives,
  teamNames,
  unit,
}: {
  mode: LiveMode;
  rows: PlayerRow[];
  meId?: string;
  limit?: number;
  raceTarget?: number;
  /** Přežití: počet životů na začátku. */
  lives?: number;
  /** Týmový mód: názvy týmů pro čtečky obrazovky. */
  teamNames?: [string, string];
  unit: string;
}) {
  const shown = limit ? rows.slice(0, limit) : rows;
  const max = mode === "SURVIVAL" ? Math.max(1, lives ?? 1) : Math.max(1, ...shown.map((p) => metricOf(mode, p)));
  return (
    <ol className="lr-board flex flex-col gap-2">
      {shown.map((p, i) => {
        const value = metricOf(mode, p, lives);
        const pct = mode === "RACE" && raceTarget ? (value / raceTarget) * 100 : (value / max) * 100;
        return (
          <li
            key={p.id}
            className="lr-rank"
            data-me={p.id === meId}
          >
            <span aria-hidden className="lr-fill absolute inset-0 opacity-20" style={{ transform: `scaleX(${Math.min(1, pct / 100)})` }} />
            <span className="lr-place">{i + 1}</span>
            <Avatar id={p.avatar} size={32} />
            <span className={`lr-name ${mode === "SURVIVAL" && value === 0 ? "line-through" : ""}`}>
              {p.team !== undefined && (
                <span role="img" aria-label={teamNames?.[p.team]} style={{ color: TEAM_STYLES[p.team].color }} className="mr-1">
                  {TEAM_STYLES[p.team].shape}
                </span>
              )}
              {p.name}
            </span>
            <span className="lr-metric">
              {value} <span className="text-xs font-semibold text-[var(--muted)]">{unit}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Barva režimu (okraje karet, zvýraznění). */
export const MODE_ACCENT: Record<LiveMode, string> = { QUIZ: "#8fd0ff", RACE: "#7ee0b0", GOLD: "#ffc933", STREAK: "#ff8a6b", SURVIVAL: "#c9a8ff", TEAMS: "#ffb3c7" };
