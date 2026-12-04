import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, FPS } from "./theme";
import { Burst } from "./fx";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Thin outline: a thick stroke eats háčky and čárky on Czech letters.
export const STROKE = { WebkitTextStroke: "5px #080b2a", paintOrder: "stroke fill" } as const;

export type Props = { from: number };
export type Item = { t: number; lines: string[]; color?: string; shake?: boolean };

export const useAbs = (from: number) => {
  const frame = useCurrentFrame();
  return { rel: frame, abs: frame + from };
};

// Well-damped spring: settles without overshoot, so nothing jitters.
export const pop = (frame: number, delay = 0, damping = 18, stiffness = 150) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: Math.max(damping, 15), stiffness, overshootClamping: true } });

// Scene shell: short fade and small slide in, short fade out at the end. No scaling, no flashes.
export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = Math.min(interpolate(frame, [0, 6], [0, 1], clamp), interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0], clamp));
  const y = interpolate(frame, [0, 8], [24, 0], clamp);
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

// Spoken phrases as kinetic text. `*word*` = accent colour. Each word fades and slides up; the block never scales.
export const Phrases: React.FC<{ from: number; items: Item[]; accent: string; top?: number; max?: number }> = ({ from, items, accent, top = 230, max = 128 }) => {
  const { abs } = useAbs(from);
  const t = abs / FPS;
  let idx = -1;
  items.forEach((it, i) => {
    if (t >= it.t - 0.02) idx = i;
  });
  if (idx < 0) return null;
  const it = items[idx];
  const local = abs - Math.round(it.t * FPS);
  const longest = Math.max(...it.lines.map((l) => l.replace(/[*~]/g, "").length));
  const size = Math.min(max, Math.floor(940 / (longest * 0.6)));
  const col = it.color ?? accent;
  return (
    <>
      <Burst at={Math.round(it.t * FPS) - from} x={540} y={top + size * 0.8} n={8} power={240} colors={[col, C.cream]} life={22} />
      <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.1, ...STROKE }}>
        {it.lines.map((line, li) => (
          <div key={li} style={{ display: "flex", justifyContent: "center", gap: size * 0.26 }}>
            {line.split(" ").map((raw, wi) => {
              const hot = raw.startsWith("*");
              const w = raw.replace(/[*~]/g, "");
              const d = li * 3 + wi * 2;
              const s = pop(local, d, 20, 170);
              return (
                <span key={wi} style={{ display: "inline-block", opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 34}px)`, color: hot ? col : C.cream }}>
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

export const Stage: React.FC<{ children: React.ReactNode; dy?: number }> = ({ children, dy = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 460, paddingBottom: 380, transform: `translateY(${dy}px)` }}>{children}</AbsoluteFill>
);
