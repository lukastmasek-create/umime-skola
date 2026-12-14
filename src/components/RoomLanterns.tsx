"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { closeRoomDetail } from "@/i18n/room3d";
import { lanterns as t } from "@/i18n/room-lanterns";
import { prefersReducedMotion } from "@/lib/motion";
import "./room-lanterns.css";

type Round = {
  pattern: number[];
  phase: "watch" | "play" | "miss" | "won";
  step: number;
  shown: boolean;
  pressed?: number;
};

function extend(previous: number[]) {
  // Adjacent beats must look different, even without motion or colour.
  const pattern = [...previous];
  const length = previous.length ? previous.length + 1 : 3;
  while (pattern.length < length) {
    const choices = [1, 2, 3].filter((n) => n !== pattern.at(-1));
    pattern.push(choices[Math.floor(Math.random() * choices.length)]);
  }
  return pattern;
}

function Lamp() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 28" shapeRendering="crispEdges">
      <path fill="#071328" d="M8 1h8v4h4v4h2v13h-2v3h-5v2H9v-2H4v-3H2V9h2V5h4z" />
      <path fill="#94704d" d="M10 2h4v3h-4zM5 6h14v3H5zM5 21h14v3H5z" />
      <path fill="#ffe1a0" d="M6 6h10v1H6zM6 21h12v1H6z" />
      <path fill="currentColor" d="M4 10h16v10H4z" />
      <path fill="#fffce1" d="M11 11h2v3h2v2h-2v3h-2v-3H9v-2h2zM5 10h2v8H5z" />
      <path fill="#1e193c" opacity=".3" d="M17 10h3v10H4v-2h13z" />
    </svg>
  );
}

// A self-contained game, never part of the room save or points ledger.
export function RoomLanterns({ locale, busy }: { locale: Locale; busy: boolean }) {
  const launcher = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [glowing, setGlowing] = useState(false);

  function leaveRound() {
    if (round?.phase === "won" && round.pattern.length === 5) setGlowing(true);
  }

  function start(pattern: number[]) {
    leaveRound();
    const shown = prefersReducedMotion();
    setRound({ pattern, step: 0, phase: shown ? "play" : "watch", shown });
  }

  useEffect(() => {
    if (round?.phase !== "watch") return;
    const timer = window.setTimeout(() => {
      const shown = prefersReducedMotion();
      if (shown || round.step + 1 === round.pattern.length) {
        setRound({ ...round, step: 0, phase: "play", shown });
      } else {
        setRound({ ...round, step: round.step + 1 });
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [round]);

  function press(n: number) {
    setRound((r) => {
      if (!r || r.phase !== "play") return r;
      if (r.pattern[r.step] !== n) return { ...r, phase: "miss", pressed: n, shown: false };
      const step = r.step + 1;
      return { ...r, step, pressed: n, phase: step === r.pattern.length ? "won" : "play" };
    });
  }

  const won = round?.phase === "won";
  const watching = round?.phase === "watch";
  const missed = round?.phase === "miss";
  const final = round?.pattern.length === 5;
  const message = won ? (final ? t.final : t.success) : watching ? t.watch : missed ? t.miss : t.play;
  const button = "btn-bouncy room-action";

  return (
    <>
      <button ref={launcher} type="button" className={button + " room-lantern-launch"} disabled={busy}
        data-glowing={glowing} aria-haspopup="dialog" onClick={() => { start(extend([])); dialog.current?.showModal(); }}>
        <Lamp />{t.title[locale]}
      </button>
      <dialog ref={dialog} className="room-lanterns" aria-labelledby="room-lantern-title"
        onClose={() => {
          leaveRound();
          setRound(null);
          launcher.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          // Native Escape closes only the game, never the underlying furniture preview.
          event.stopPropagation();
          if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
          if (/^[123]$/.test(event.key)) press(Number(event.key));
        }}>
        <header>
          <h2 id="room-lantern-title">{t.title[locale]}</h2>
          <button type="button" className={button} aria-label={closeRoomDetail[locale]} onClick={() => dialog.current?.close()}>×</button>
        </header>
        {round && (
          <div className="room-echo" data-phase={round.phase}>
            <p>{t.instructions[locale]}</p>
            <div className="room-echo-lights">
              {[1, 2, 3].map((n) => (
                <button key={n} type="button" data-lamp={n} aria-keyshortcuts={String(n)}
                  aria-disabled={round.phase !== "play"} onClick={() => press(n)}
                  data-lit={won || (watching ? round.pattern[round.step] : round.pressed) === n}>
                  <Lamp /><strong>{n}</strong>
                </button>
              ))}
            </div>
            <div role="status" aria-atomic="true">
              <strong>{message[locale]}</strong>
              {!watching && <span className="sr-only">
                {round.pattern.slice(0, round.shown ? undefined : round.step).join(", ")}. {round.step} / {round.pattern.length}
              </span>}
            </div>
            <div className="room-echo-pattern" aria-hidden="true">
              {round.pattern.map((n, i) => (
                <span key={i} data-done={!watching && i < round.step} data-error={missed && i === round.step}>
                  {missed && i === round.step ? round.pressed : round.shown || i < round.step || (watching && i === round.step) ? n : "·"}
                </span>
              ))}
            </div>
            <div className="room-echo-actions">
              <button type="button" className={won ? button + " room-buy" : button}
                onClick={() => start(won ? extend(final ? [] : round.pattern) : round.pattern)}>
                {(won ? (final ? t.again : t.next) : missed ? t.retry : t.replay)[locale]}
              </button>
              {!won && (
                <button type="button" className={button} aria-pressed={round.shown} onClick={() => setRound({
                  ...round, shown: !round.shown, phase: "play",
                  ...(watching || missed ? { step: 0, pressed: undefined } : {}),
                })}>
                  {round.shown ? t.hide[locale] : t.show[locale]}
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
