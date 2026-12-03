import React from "react";
import { AbsoluteFill } from "remotion";
import { C, useCurrentFrame } from "./theme";

const r = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Parallax shapes at different depths: far = small, slow, blurred; near = big, fast, blurred */
export const DepthBg: React.FC<{ shift?: number; n?: number }> = ({ shift = 0, n = 26 }) => {
  const f = useCurrentFrame();
  const cols = [C.yellow, C.coral, C.blue, C.green, C.violet];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: n }).map((_, i) => {
        const depth = r(i, 1);                       // 0 far .. 1 near
        const factor = 0.12 + depth * 1.5;
        const size = 26 + depth * depth * 190;
        const blur = depth < 0.25 ? (0.25 - depth) * 14 : depth > 0.78 ? (depth - 0.78) * 70 : 0;
        const op = depth < 0.25 ? 0.35 : depth > 0.78 ? 0.35 : 0.5;
        const bx = r(i, 2) * 1500 - 210, by = r(i, 3) * 2100 - 100;
        const x = (((bx + shift * factor + Math.sin(f / (60 + i * 3) + i) * 18) % 1500) + 1500) % 1500 - 210;
        const y = by + Math.cos(f / (70 + i * 2) + i) * 26 * (0.4 + depth);
        const col = cols[i % 5], kind = i % 4;
        const base: React.CSSProperties = { position: "absolute", left: x, top: y, width: size, height: size, opacity: op, filter: `blur(${blur}px)`, transform: `rotate(${f * (0.3 + depth) * (i % 2 ? 1 : -1)}deg)` };
        if (kind === 0) return <div key={i} style={{ ...base, borderRadius: "50%", background: col }} />;
        if (kind === 1) return <div key={i} style={{ ...base, borderRadius: "50%", border: `${Math.max(3, size * 0.12)}px solid ${col}` }} />;
        if (kind === 2) return <div key={i} style={{ ...base, borderRadius: size * 0.28, background: col }} />;
        return <div key={i} style={{ ...base, background: `linear-gradient(${col},${col}) center/22% 100% no-repeat, linear-gradient(${col},${col}) center/100% 22% no-repeat` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Depth carousel: active item big & sharp, neighbours smaller, blurred and dimmed behind it */
export const Track: React.FC<{ items: React.ReactNode[]; a: number; cx?: number; cy?: number; spacing?: number; alpha?: number }> = ({ items, a, cx = 540, cy = 880, spacing = 640, alpha = 1 }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    {items.map((it, i) => {
      const d = i - a, ad = Math.abs(d);
      if (ad > 2.6) return null;
      const s = (0.42 + 0.58 / (1 + ad * ad * 2.2)) * 1.3;
      return (
        <div key={i} style={{ position: "absolute", left: cx + d * spacing, top: cy + ad * ad * 38, transform: `translate(-50%,-50%) scale(${s}) rotate(${d * -5}deg)`, opacity: Math.max(0, 1 - ad * 0.3), filter: `blur(${Math.min(10, ad * ad * 4)}px) brightness(${1 - Math.min(0.5, ad * 0.22)})`, zIndex: Math.round(100 - ad * 10) }}>{it}</div>
      );
    })}
  </AbsoluteFill>
);
