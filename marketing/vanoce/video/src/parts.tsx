import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "./theme";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Calm navy backdrop, falling snow and a string of lights along the top edge (inside the unsafe strip).
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const bulbs = ["#ff5a3c", "#ffc933", "#4ade9c", "#5aa9ff"];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 40%, #27319a 0%, #141a52 48%, #090c2b 100%)", overflow: "hidden" }}>
      {Array.from({ length: 64 }).map((_, i) => {
        const size = 5 + rnd(i + 1) * 10;
        const speed = 1.6 + rnd(i + 2) * 3.2;
        const y = ((rnd(i + 3) * 2100 + f * speed) % 2100) - 90;
        const x = rnd(i + 4) * 1080 + Math.sin(f / 26 + i) * 28;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: "#fff", opacity: 0.25 + rnd(i + 5) * 0.4 }} />;
      })}
      <svg width="1080" height="150" viewBox="0 0 1080 150" style={{ position: "absolute", top: 0, left: 0 }}>
        <path d="M-10 30 Q 135 110 270 40 T 540 44 T 810 40 T 1090 30" fill="none" stroke="#0b3d2b" strokeWidth="9" strokeLinecap="round" />
        {Array.from({ length: 15 }).map((_, i) => {
          const x = 40 + i * 71;
          const y = 52 + Math.sin((i / 14) * Math.PI * 4) * 22 + (i % 2) * 6;
          const on = 0.55 + 0.45 * Math.sin(f / 5 + i * 1.7);
          const col = bulbs[i % 4];
          return (
            <g key={i}>
              <circle cx={x} cy={y + 14} r="22" fill={col} opacity={0.22 * on} />
              <rect x={x - 5} y={y - 4} width="10" height="9" rx="3" fill="#0b3d2b" />
              <ellipse cx={x} cy={y + 14} rx="9" ry="12" fill={col} opacity={0.55 + 0.45 * on} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Chip: React.FC<{ label: string; bg: string; fg?: string; size?: number; style?: React.CSSProperties }> = ({ label, bg, fg = C.ink, size = 40, style }) => (
  <div style={{ fontFamily: "Fredoka, system-ui, sans-serif", fontWeight: 600, fontSize: size, color: fg, background: bg, borderRadius: 999, padding: `${size * 0.3}px ${size * 0.8}px`, boxShadow: "0 8px 0 rgba(0,0,0,.25)", whiteSpace: "nowrap", ...style }}>{label}</div>
);
