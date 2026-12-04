"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMotionPreference } from "./useMotionPreference";

// Přechod mezi sekcemi úvodní stránky. Vrstvy zespodu nahoru (vše leží POD obsahem sekce, z-index: -1):
// 1) barevné prolnutí: spodní část sekce se plynule mění na barvu další sekce,
// 2) tři vlny různé rychlosti a výšky; tvar se morfuje (SMIL animace d), přední je vyplněná barvou další sekce,
// 3) světelný paprsek přejíždí přes hranu,
// 4) SVG jiskry a hvězdičky plující přes hranu.
// Morfování se vypne při reduced-motion nebo přepínači Animace (data-motion="off").
// Výkon: SMIL morfování se pozastaví, když je přechod mimo obrazovku nebo je panel skrytý (pauseAnimations),
// a záře čar je levný široký tah pod čarou místo filtru drop-shadow, který by se přepočítával v každém snímku.

const W = 2880;
const H = 160;
const STEP = 48;

// Periody 720 a 360 dělí polovinu šířky (1440), proto smyčka posunu navazuje bez skoku.
function buildPaths(base: number, amp: number, amp2: number, phase: number) {
  const pts: string[] = [];
  let prevY = 0;
  for (let x = 0; x <= W; x += STEP) {
    const raw = base + amp * Math.sin((x / 720) * 2 * Math.PI + phase) + amp2 * Math.sin((x / 360) * 2 * Math.PI + phase * 0.6 + 1);
    const y = Math.round(raw / 8) * 8; // pixelové schody po 8 jednotkách
    pts.push(x === 0 ? `M${x} ${y}` : `L${x} ${prevY}L${x} ${y}`);
    prevY = y;
  }
  const line = pts.join(" ");
  return { line, fill: `${line} L${W} ${H} L0 ${H} Z` };
}

// Dva tvary se stejným počtem bodů: SMIL animace d mezi nimi dává plynulé morfování.
const BACK_A = buildPaths(80, 36, 12, 2.4);
const BACK_B = buildPaths(90, 26, 16, 4.1);
const MID_A = buildPaths(96, 30, 10, 1.3);
const MID_B = buildPaths(88, 22, 14, 3.6);
const FRONT_A = buildPaths(104, 26, 9, 0);
const FRONT_B = buildPaths(98, 30, 7, 2.2);

const SPARKS = [
  { left: "8%", top: "14%", size: 22, d: "17s", delay: "-3s", c: "glow" },
  { left: "27%", top: "34%", size: 12, d: "23s", delay: "-11s", c: "white" },
  { left: "44%", top: "8%", size: 18, d: "14s", delay: "-6s", c: "white" },
  { left: "61%", top: "30%", size: 28, d: "19s", delay: "-7s", c: "glow" },
  { left: "79%", top: "12%", size: 14, d: "21s", delay: "-14s", c: "white" },
  { left: "92%", top: "40%", size: 20, d: "27s", delay: "-15s", c: "glow" },
] as const;

function Spark({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M10 0h4v10h10v4H14v10h-4V14H0v-4h10z" fill={color} shapeRendering="crispEdges" />
    </svg>
  );
}

// SMIL běží jen tehdy, když je přechod vidět a panel je aktivní.
function useSmilPause(ref: RefObject<HTMLDivElement | null>, on: boolean) {
  useEffect(() => {
    const host = ref.current;
    if (!host || !on) return;
    const svgs = Array.from(host.querySelectorAll("svg"));
    let onScreen = true;
    const apply = () => {
      const run = onScreen && !document.hidden;
      for (const svg of svgs) {
        if (run) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      apply();
    }, { rootMargin: "100px 0px" });
    io.observe(host);
    document.addEventListener("visibilitychange", apply);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, [ref, on]);
}

function Morph({ on, a, b, dur, begin = "0s" }: { on: boolean; a: string; b: string; dur: string; begin?: string }) {
  if (!on) return null;
  return <animate attributeName="d" values={`${a};${b};${a}`} dur={dur} begin={begin} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1 0.45 0 0.55 1" />;
}

// Čára vlny se září: pod ostrou čarou leží široký průsvitný tah (levná „bloom“ záře bez filtru).
function GlowLine({ a, b, on, dur, begin, color, width, opacity = 1 }: { a: string; b: string; on: boolean; dur: string; begin?: string; color: string; width: number; opacity?: number }) {
  return (
    <>
      <path d={a} fill="none" stroke={color} strokeOpacity={0.16 * opacity} strokeWidth={width + 6} strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <Morph on={on} a={a} b={b} dur={dur} begin={begin} />
      </path>
      <path d={a} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={width} vectorEffect="non-scaling-stroke" className="section-wave-line" style={{ filter: "none" }}>
        <Morph on={on} a={a} b={b} dur={dur} begin={begin} />
      </path>
    </>
  );
}

export function SectionWave({ fill, glow = "#8ea2ff", className = "" }: { fill: string; glow?: string; className?: string }) {
  const morph = !useMotionPreference();
  const wave = useRef<HTMLDivElement>(null);
  useSmilPause(wave, morph);
  return (
    <div aria-hidden className={`section-blend ${className}`} style={{ ["--sb-fill" as string]: fill, ["--sb-glow" as string]: glow }}>
      <div className="section-wave" ref={wave}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="section-wave-drift section-wave-back" shapeRendering="crispEdges">
          <path d={BACK_A.fill} fill={glow} fillOpacity={0.08}>
            <Morph on={morph} a={BACK_A.fill} b={BACK_B.fill} dur="13s" />
          </path>
          <GlowLine a={BACK_A.line} b={BACK_B.line} on={morph} dur="13s" color={glow} width={2} opacity={0.55} />
        </svg>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="section-wave-drift section-wave-mid" shapeRendering="crispEdges">
          <path d={MID_A.fill} fill={glow} fillOpacity={0.14}>
            <Morph on={morph} a={MID_A.fill} b={MID_B.fill} dur="9s" begin="-3s" />
          </path>
          <GlowLine a={MID_A.line} b={MID_B.line} on={morph} dur="9s" begin="-3s" color={glow} width={1.5} opacity={0.7} />
        </svg>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="section-wave-drift section-wave-front" shapeRendering="crispEdges">
          <path d={FRONT_A.fill} fill={fill}>
            <Morph on={morph} a={FRONT_A.fill} b={FRONT_B.fill} dur="7s" />
          </path>
          <GlowLine a={FRONT_A.line} b={FRONT_B.line} on={morph} dur="7s" color={glow} width={2.5} />
        </svg>
      </div>
      <span className="section-sweep" />
      {SPARKS.map((s, i) => (
        <span key={i} className="section-spark" style={{ left: s.left, top: s.top, ["--sd" as string]: s.d, ["--sdl" as string]: s.delay }}>
          <Spark size={s.size} color={s.c === "glow" ? glow : "#ffffff"} />
        </span>
      ))}
    </div>
  );
}
