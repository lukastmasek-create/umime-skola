import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const PALETTE = [C.yellow, C.coral, C.blue, C.mint, C.cream];

// Kept for the scene wipe colour in Video.tsx; the hard colour wipe itself was dropped (it read as a glitch).
export const WipeCtx = React.createContext<string>(C.blue);

// Small round sparkle burst. Fixed sizes, no spinning, capped count, fades smoothly.
export const Burst: React.FC<{ at: number; x?: number; y?: number; n?: number; power?: number; colors?: string[]; life?: number }> = ({ at, x = 540, y = 960, n = 12, power = 320, colors = PALETTE, life = 30 }) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > life) return null;
  const p = d / life;
  const ease = 1 - Math.pow(1 - p, 3);
  const count = Math.min(n, 14);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + rnd(i) * 0.5;
        const dist = power * ease * (0.6 + rnd(i + 9) * 0.6);
        const size = 12 + rnd(i + 3) * 12;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * dist - size / 2, top: y + Math.sin(a) * dist + p * p * 40 - size / 2, width: size, height: size, borderRadius: "50%", background: colors[i % colors.length], opacity: (1 - p) * 0.95 }} />;
      })}
    </AbsoluteFill>
  );
};

export const Ring: React.FC<{ at: number; x?: number; y?: number; color?: string; size?: number; life?: number }> = ({ at, x = 540, y = 960, color = C.cream, size = 500, life = 24 }) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > life) return null;
  const p = d / life;
  const s = size * (0.3 + (1 - Math.pow(1 - p, 3)) * 0.9);
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", border: `${10 * (1 - p) + 2}px solid ${color}`, opacity: (1 - p) * 0.8 }} />;
};

// Soft pulsing glow behind an object (one radial blob, slow pulse).
export const Glow: React.FC<{ color: string; size?: number; y?: number; speed?: number }> = ({ color, size = 900, y = 1000, speed = 14 }) => {
  const f = useCurrentFrame();
  const s = 1 + Math.sin(f / speed) * 0.04;
  return <div style={{ position: "absolute", left: 540 - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${color}44 0%, ${color}00 68%)`, transform: `scale(${s})` }} />;
};

// Camera: one slow, continuous push-in. No per-beat punch or tilt.
export const Camera: React.FC<{ hits?: number[]; fps: number; total: number; children: React.ReactNode }> = ({ total, children }) => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, total], [1, 1.03], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};
