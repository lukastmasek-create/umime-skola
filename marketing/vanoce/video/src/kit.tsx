import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, FPS } from "./theme";
// (Chip unused)
import { Burst, Glow, Ring, SpeedLines, Wipe } from "./fx";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const STROKE = { WebkitTextStroke: "10px #080b2a", paintOrder: "stroke fill" } as const;

export type Props = { from: number };
export type Item = { t: number; lines: string[]; color?: string; shake?: boolean };

export const useAbs = (from: number) => {
  const frame = useCurrentFrame();
  return { rel: frame, abs: frame + from };
};

export const pop = (frame: number, delay = 0, damping = 9, stiffness = 170) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping, stiffness } });

// Scene shell: hard, fast cut-in (short slide) so the edit feels punchy.
export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 5], [36, 0], clamp);
  const o = interpolate(frame, [0, 3], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px) scale(${interpolate(frame, [0, 9], [1.12, 1], clamp)})` }}>{children}</AbsoluteFill>
      <Wipe />
    </AbsoluteFill>
  );
};

// Spoken phrases as kinetic text. `*word*` = accent colour, `~word~` = struck through.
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
  const size = Math.min(max, Math.floor(940 / (longest * 0.54)));
  const punch = interpolate(local, [0, 7], [1.1, 1], clamp);
  const shake = it.shake ? Math.sin(local * 1.9) * 26 * Math.max(0, 1 - local / 14) : 0;
  return (
    <>
    <Burst at={Math.round(it.t * FPS) - from} x={540} y={top + size * 0.8} n={12} power={300} colors={[it.color ?? accent, C.cream, it.color ?? accent]} life={22} />
    <div
      style={{
        position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700,
        fontSize: size, lineHeight: 1.08, ...STROKE, transform: `scale(${punch}) translateX(${shake}px)`,
      }}
    >
      {it.lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: size * 0.22 }}>
          {line.split(" ").map((raw, wi) => {
            const hot = raw.startsWith("*");
            const strike = raw.startsWith("~");
            const w = raw.replace(/[*~]/g, "");
            const s = pop(local, li * 4 + wi * 3, 10, 210);
            const wl = local - (li * 4 + wi * 3);
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block", opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 60}px) scale(${1.9 - 0.9 * s}) rotate(${(1 - s) * (wi % 2 ? 9 : -9)}deg)`,
                  filter: wl < 6 ? `blur(${Math.max(0, 8 - wl * 1.6)}px)` : undefined,
                  textShadow: hot || strike ? `0 0 ${34 * Math.max(0, 1 - local / 30) + 6}px ${it.color ?? accent}` : undefined,
                  color: hot || strike ? (it.color ?? accent) : C.cream, position: "relative",
                }}
              >
                {w}
                {strike && (
                  <span style={{ position: "absolute", left: -6, right: -6, top: "54%", height: 14, borderRadius: 7, background: C.coral, boxShadow: "0 0 0 5px #080b2a", transform: `scaleX(${interpolate(local, [10, 18], [0, 1], clamp)})`, transformOrigin: "left" }} />
                )}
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

export const Source: React.FC<{ text: string; delay?: number }> = ({ text, delay = 20 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [delay, delay + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", bottom: 400, left: 0, right: 0, textAlign: "center", opacity: o * 0.9, fontFamily: FONT, fontWeight: 500, fontSize: 34, color: "#b9c4ff" }}>
      {text}
    </div>
  );
};
