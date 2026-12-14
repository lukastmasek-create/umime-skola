import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { LiveText } from "@/i18n/live";
import { recall } from "@/i18n/live-recall";
import type { LiveMode } from "@/lib/live/types";
import { MODE_ACCENT } from "./shared";
import "./round-stage.css";

export type StagePhase = "open" | "sending" | "locked" | "correct" | "miss" | "skip" | "watch" | "chest";

// One stepped, three-face plinth with a different enamel relief per mode.
function Relief({ mode }: { mode: LiveMode }) {
  switch (mode) {
    case "QUIZ": return <>
      <path d="M5 4h3V2h16v3h3v10h-4v3h-5v4h-6v-8h5v-2h4V8h-2V7h-7v2h-1v3H5zM12 25h6v5h-6z"/>
      <path fill="#fff5df" d="M8 4h12v2H8zM7 6h2v4H7zM14 25h3v1h-3z"/>
    </>;
    case "RACE": return <>
      <path d="M5 3h7v4h16v12h-9v-2h-7v-1H9v13H5z"/>
      <path fill="#fff5df" d="M6 4h2v23H6zM10 5h8v2h10v2H10z"/>
      <path fill="#182744" d="M10 9h4v4h-4zM14 13h4v4h-4zM18 9h4v4h-4zM22 13h5v4h-5z"/>
    </>;
    case "GOLD": return <>
      <path d="M2 9h3V6h22v3h3v18H2z"/>
      <path fill="#ad5732" d="M6 9h20v6H6zM6 18h20v7H6z"/>
      <path fill="#71394c" d="M2 14h28v3H2zM9 10h2v4H9zM21 10h2v4h-2z"/>
      <path fill="#fff5df" d="M5 7h20v2H5zM12 14h8v7h-8z"/>
      <path fill="#182744" d="M15 16h2v3h-2z"/>
    </>;
    case "STREAK": return <>
      <path d="M17 0h3v5h3v8h2v-3h2v5h2v8h-3v4h-4v2H9v-2H5v-4H3v-9h3V9h3v5h3V8h3V5h2z"/>
      <path fill="#ffcf63" d="M9 18h3v3h2v-5h2v-5h3v5h2v4h2v6h-3v2h-9v-2H9z"/>
      <path fill="#fff5df" d="M14 24h2v-3h2v6h-4z"/>
    </>;
    case "SURVIVAL": return <>
      <path d="M2 8h3V5h8v3h6V5h8v3h3v10h-3v3h-3v3h-4v3h-3v2h-2v-2h-3v-3H8v-3H5v-3H2z"/>
      <path fill="#fff5df" d="M5 9h3V7h4v2H9v3H7v4H5zM20 7h5v2h-5z"/>
      <path fill="#785abb" d="M24 17h3v2h-3v3h-4v3h-3v-3h2v-2h5z"/>
    </>;
    case "TEAMS": return <>
      <path fill="#ff8a6b" d="M4 5h9v2h2v8H3V7h1zM1 20h3v-3h10v3h2v7H1z"/>
      <path fill="#8fd0ff" d="M19 5h9v2h1v8H17V7h2zM17 20h2v-3h10v3h2v7H17z"/>
      <path fill="#fff5df" d="M5 7h6v2H5zM19 7h6v2h-6z"/>
      <path fill="#1e3453" d="M7 11h2v2H7zM12 11h2v2h-2zM18 11h2v2h-2zM23 11h2v2h-2z"/>
    </>;
  }
}

export function RoundStage({ locale, t, mode, phase, name, children }: {
  locale: Locale; t: LiveText; mode: LiveMode; phase: StagePhase; name: string; children: ReactNode;
}) {
  const labels = {
    open: t.create.modes[mode].name, sending: recall.sending[locale], locked: recall.locked[locale],
    correct: t.play.correct, miss: t.play.wrong, skip: recall.skipped[locale],
    watch: recall.watch[locale], chest: t.play.chestTitle,
  };
  return (
    <div className="lr-stage" data-phase={phase} style={{ "--lr-accent": MODE_ACCENT[mode] } as CSSProperties}>
      <svg viewBox="0 0 70 54" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
        <path fill="#090e23" d="M4 38h62v9h-8v3h-9v3H21v-3h-9v-3H4z"/>
        <path fill="#304979" d="M5 37h60v8h-9v3h-9v3H23v-3h-9v-3H5z"/>
        <path fill="#476095" d="M5 35h9v-3h10v-3h22v3h10v3h9v4h-9v3h-9v3H23v-3h-9v-3H5z"/>
        <path fill="#182541" d="M12 36h5v-2h12v-2h12v2h12v2h5v2h-7v2H19v-2h-7z"/>
        <path fill="currentColor" d="M5 38h10v2H5zM15 41h9v2h-9zM24 44h22v2H24zM46 41h9v2h-9zM55 38h10v2H55z"/>
        <g key={phase} className="lr-stage__motion">
          <g transform="translate(21 9)" opacity=".55"><Relief mode={mode}/></g>
          <g transform="translate(19 5)" fill="var(--lr-accent)"><Relief mode={mode}/></g>
          <path fill="currentColor" d="M8 17h2v-2h1v2h2v1h-2v2h-1v-2H8zM52 7h3V4h1v3h3v1h-3v3h-1V8h-3zM59 24h2v2h-2z"/>
        </g>
      </svg>
      <span className="lr-stage__name">{name}<strong>{labels[phase]}</strong></span>
      <span className="lr-stage__score">{children}</span>
    </div>
  );
}
