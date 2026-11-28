"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CritterKind } from "@/components/HomePixelArt";
import { Sprite } from "@/components/HomePixelScene";
import { HangIcon } from "@/components/HangDecor";
import { HomeCountUp } from "@/components/HomeCountUp";
import { HomeTransLandscape } from "@/components/HomeTransLandscape";
import type { HomeTransText } from "@/i18n/home-trans";

// Herní přechod mezi sekcemi úvodní stránky („level“):
// Schválená ilustrace ve dvou pásech, živé překlady, ticker, počítadlo a mince ke sbírání.
// Animace běží jen poblíž obrazovky; bez scroll listenerů a animační smyčky.
// Mince a zvuk sdílí stav s HomeCoinHud přes localStorage a událost „hp-store“.

type Icon = "star" | "check" | "bulb" | "flag" | "bolt" | "search" | "pulse";
type Scenery = "lamp" | "chest" | "sign" | "crystal";
export type TransCritter = { kind: CritterKind; dur: number; delay: number; left?: boolean };

const COLORS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];
const COIN = [".yyy.", "yyhyy", "yhyyy", "yyyyy", ".yyy."];

function motionOff() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-motion") === "off";
}

// Sdílený stav mincí a zvuku v localStorage; změny hlásí událost „hp-store“.
function readNum(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
function write(key: string, v: string) {
  try {
    localStorage.setItem(key, v);
  } catch {
    /* bez úložiště */
  }
  window.dispatchEvent(new Event("hp-store"));
}
function subscribe(cb: () => void) {
  window.addEventListener("hp-store", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("hp-store", cb);
    window.removeEventListener("storage", cb);
  };
}
const noop = () => () => {};
const today = () => Math.floor(Date.now() / 86_400_000);

export function soundEnabled() {
  try {
    return localStorage.getItem("hp-sound") === "1";
  } catch {
    return false;
  }
}

let audio: AudioContext | null = null;
export function blip(kind: "coin" | "hello" | "level") {
  if (!soundEnabled()) return;
  try {
    audio ??= new AudioContext();
    const notes = kind === "coin" ? [988, 1319] : kind === "hello" ? [523, 659] : [392, 523, 659, 784];
    notes.forEach((f, i) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = "square";
      o.frequency.value = f;
      const t = audio!.currentTime + i * 0.07;
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g).connect(audio!.destination);
      o.start(t);
      o.stop(t + 0.13);
    });
  } catch {
    /* zvuk není k dispozici */
  }
}


export function HomeTrans({
  level,
  total,
  fill,
  blendFrom = fill,
  blendTo = fill,
  label,
  icons,
  stat,
  ticker,
  t,
}: {
  level: number;
  total: number;
  fill: string;
  blendFrom?: string;
  blendTo?: string;
  label: string;
  icons: Icon[];
  critters: TransCritter[];
  scenery: { kind: Scenery; x: number }[];
  stat: { n: number; label: string };
  ticker: string[];
  t: HomeTransText;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState(false);
  const day = useSyncExternalStore(noop, today, () => 0);
  const tip = t.tips[(day + level) % t.tips.length];
  const [taken, setTaken] = useState<boolean[]>([false, false, false]);

  // Vstupní animace a pozastavení dekorací mimo obrazovku.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = motionOff();

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setOpen(true);
        if (!still) blip("level");
      },
      { threshold: 0.18, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);

    const nearIo = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
      },
      { rootMargin: "220px 0px" },
    );
    nearIo.observe(el);

    return () => {
      io.disconnect();
      nearIo.disconnect();
    };
  }, []);

  function take(i: number) {
    if (taken[i]) return;
    setTaken((s) => s.map((v, j) => (j === i ? true : v)));
    blip("coin");
    write("hp-coins", String(readNum("hp-coins") + 1));
  }

  // Centers of the three coins in the original 2172px artwork.
  const coinX = [54.83, 66.02, 68.74];

  return (
    <div
      ref={ref}
      className={`hp-trans hp-trans-cinematic${open ? " is-open" : ""}${near ? " is-near" : ""}`}
      style={{ ["--tf" as string]: fill, ["--scene-from" as string]: blendFrom, ["--scene-to" as string]: blendTo, ["--travel-phase" as string]: `${-level * 4}s` }}
      onPointerEnter={() => blip("hello")}
    >
      <HomeTransLandscape />
      <span className="hp-trans-dither hp-trans-dither-top" aria-hidden />

      <div className="hp-trans-top">
        <div className="hp-trans-banner">
          <span className="hp-trans-lv">
            {t.level} {level}
          </span>
          <span className="hp-trans-label">▸ {label}</span>
          <span className="hp-trans-bar" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={i < level ? "on" : undefined} style={{ ["--i" as string]: i }} />
            ))}
          </span>
        </div>
        <div className="hp-trans-icons" aria-hidden>
          {icons.map((k, i) => (
            <span key={i} className="hp-trans-chip" style={{ ["--ac" as string]: COLORS[i % COLORS.length], ["--i" as string]: i }}>
              <HangIcon kind={k} size={16} />
            </span>
          ))}
        </div>
        <div className="hp-trans-stat">
          <HomeCountUp value={stat.n} delay={450} className="hp-trans-stat-n" />
          <span className="hp-trans-stat-l">{stat.label}</span>
        </div>
      </div>

      <p className="hp-trans-tip">
        <span className="hp-trans-tip-ic" aria-hidden>
          <HangIcon kind="bulb" size={14} />
        </span>
        <b>{t.tip}:</b> {tip}
      </p>

      <div className="hp-trans-ticker" aria-hidden>
        <div className="hp-trans-ticker-in">
          {[...ticker, ...ticker].map((s, i) => (
            <span key={i}>
              {s}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <div className="hp-trans-scene">
        <div className="hp-trans-art-stage">
          <HomeTransLandscape foreground />
          {coinX.map((x, i) => (
            <button
              key={i}
              type="button"
              className={`hp-coin hp-art-coin${taken[i] ? " is-taken" : ""}`}
              style={{ left: `${x}%`, ["--i" as string]: i }}
              aria-label={t.coinPick}
              disabled={taken[i]}
              tabIndex={taken[i] ? -1 : 0}
              onClick={() => take(i)}
            >
              <span className="hp-art-coin-check" aria-hidden>✓</span>
            </button>
          ))}
          <span className="hp-trans-lantern" aria-hidden />
          <span className="hp-trans-bubble" aria-hidden>{t.hello}</span>
        </div>
      </div>

      <span className="hp-gate hp-gate-l" aria-hidden />
      <span className="hp-gate hp-gate-r" aria-hidden />
      <span className="hp-gate-plate" aria-hidden>
        {t.level} {level}
      </span>
      <span className="hp-trans-dither hp-trans-dither-bottom" aria-hidden />
    </div>
  );
}

// Počítadlo sebraných mincí a přepínač 8-bit zvuků (výchozí vypnuto). Drží se v rohu obrazovky.
export function HomeCoinHud({ t }: { t: HomeTransText }) {
  const coins = useSyncExternalStore(subscribe, () => readNum("hp-coins"), () => 0);
  const sound = useSyncExternalStore(subscribe, soundEnabled, () => false);

  function toggle() {
    write("hp-sound", sound ? "0" : "1");
    if (!sound) blip("coin");
  }

  return (
    <div className="hp-hud">
      <span key={coins} className="hp-hud-coins" aria-label={`${t.coins}: ${coins}`}>
        <svg viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden>
          <Sprite rows={COIN} pal={{ y: "#ffc933", h: "#fff3b0" }} x={0} y={0} />
        </svg>
        <span>× {coins}</span>
      </span>
      <button type="button" className="hp-hud-sound" onClick={toggle} aria-pressed={sound} aria-label={sound ? t.soundOff : t.soundOn} title={sound ? t.soundOff : t.soundOn}>
        {sound ? "♪" : "×"}
      </button>
    </div>
  );
}
