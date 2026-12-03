import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const PALETTE = [C.yellow, C.coral, C.blue, C.mint, C.cream];

export const WipeCtx = React.createContext<string>(C.blue);

export const Ring: React.FC<{ at: number; x?: number; y?: number; color?: string; size?: number; life?: number }> = ({ at, x = 540, y = 960, color = C.cream, size = 500, life = 22 }) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > life) return null;
  const p = d / life;
  const s = size * (0.2 + (1 - Math.pow(1 - p, 3)) * 1.1);
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", border: `${16 * (1 - p) + 2}px solid ${color}`, opacity: 1 - p }} />;
};

export const SpeedLines: React.FC<{ at: number; life?: number; color?: string; y?: number }> = ({ at, life = 16, color = C.cream, y = 960 }) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > life) return null;
  const p = d / life;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: (1 - p) * 0.9 }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const a = (i / 26) * 360 + rnd(i) * 8;
        const r0 = 330 + p * 340 + rnd(i + 2) * 120;
        const len = 160 + rnd(i + 4) * 280;
        return (
          <div key={i} style={{ position: "absolute", left: 540, top: y, width: len, height: 7 + rnd(i + 6) * 7, borderRadius: 6, background: color, opacity: 0.55, transformOrigin: "0 50%", transform: `rotate(${a}deg) translateX(${r0}px)` }} />
        );
      })}
    </AbsoluteFill>
  );
};

// Soft pulsing glow behind an object (stays clean: one radial blob).
export const Glow: React.FC<{ color: string; size?: number; y?: number; speed?: number }> = ({ color, size = 900, y = 1000, speed = 7 }) => {
  const f = useCurrentFrame();
  const s = 1 + Math.sin(f / speed) * 0.06;
  return <div style={{ position: "absolute", left: 540 - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${color}55 0%, ${color}00 68%)`, transform: `scale(${s})` }} />;
};

// Fast colour wipe over the first frames of a scene.
export const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const color = React.useContext(WipeCtx);
  if (f > 11) return null;
  const x = interpolate(f, [0, 11], [-130, 130], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -100, bottom: -100, width: "70%", left: `${x - 35}%`, background: `linear-gradient(90deg, ${color}00, ${color} 30%, ${color} 70%, ${color}00)`, transform: "skewX(-14deg)", opacity: 0.95 }} />
    </AbsoluteFill>
  );
};

// Camera: continuous slow push-in plus a punch + tiny tilt on every spoken beat.
export const Camera: React.FC<{ hits: number[]; fps: number; total: number; children: React.ReactNode }> = ({ hits, fps, total, children }) => {
  const f = useCurrentFrame();
  const t = f / fps;
  let punch = 0;
  let tilt = 0;
  hits.forEach((h, i) => {
    const d = t - h;
    if (d >= 0 && d < 0.6) {
      const v = Math.exp(-d * 9);
      if (v > punch) {
        punch = v;
        tilt = (i % 2 ? 1 : -1) * v;
      }
    }
  });
  const scale = 1 + 0.035 * (f / total) + 0.045 * punch;
  return <AbsoluteFill style={{ transform: `scale(${scale}) rotate(${tilt * 0.7}deg)`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};
