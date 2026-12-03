import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";

export const useSp = (delay = 0, damping = 14, stiffness = 140) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

export const Background: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 40%, #27319a 0%, #141a52 48%, #090c2b 100%)` }} />
);

export const Scene: React.FC<{ children: React.ReactNode; last?: boolean }> = ({ children, last }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inn = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const out = last ? 1 : interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  return <AbsoluteFill style={{ opacity: Math.min(inn, out) }}>{children}</AbsoluteFill>;
};

export const Headline: React.FC<{ lines: string[]; accent: string }> = ({ lines, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(110, Math.floor(920 / (longest * 0.55)));
  return (
    <div
      style={{
        position: "absolute", top: 230, left: 0, right: 0, textAlign: "center",
        fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1,
        WebkitTextStroke: "10px #080b2a", paintOrder: "stroke fill",
      }}
    >
      {lines.map((l, i) => {
        const s = spring({ frame: frame - i * 5, fps, config: { damping: 16, stiffness: 120 } });
        const isAccent = lines.length === 1 || i === lines.length - 1;
        return (
          <div key={i} style={{ color: isAccent ? accent : C.cream, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 420, paddingBottom: 340 }}>{children}</AbsoluteFill>
);

export const Notebook: React.FC<{ scale?: number; rot?: number }> = ({ scale = 1, rot = -4 }) => (
  <div
    style={{
      width: 620, height: 740, position: "relative", overflow: "hidden", borderRadius: 40, background: C.cream,
      transform: `rotate(${rot}deg) scale(${scale})`,
      boxShadow: "0 40px 80px rgba(0,0,0,.45), 0 10px 0 #d9c9a0",
      backgroundImage: "repeating-linear-gradient(transparent 0 78px, #cfd8f5 78px 82px)",
      backgroundPosition: "0 130px",
    }}
  >
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 96, background: "#e9d9ad" }} />
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", top: 30, left: 70 + i * 120, width: 36, height: 36, borderRadius: 18, background: C.navy }} />
    ))}
    <div style={{ position: "absolute", left: 84, top: 96, bottom: 0, width: 5, background: C.coral, opacity: 0.7 }} />
    <div style={{ position: "absolute", left: 120, top: 270, fontFamily: FONT, fontWeight: 800, fontSize: 68, color: C.panel, whiteSpace: "nowrap" }}>
      2/3 + 3/4 = <span style={{ color: C.coral }}>?</span>
    </div>
  </div>
);

export const Chip: React.FC<{ label: string; bg: string; fg?: string; size?: number; style?: React.CSSProperties }> = ({ label, bg, fg = C.ink, size = 40, style }) => (
  <div
    style={{
      fontFamily: FONT, fontWeight: 600, fontSize: size, color: fg, background: bg, borderRadius: 999,
      padding: `${size * 0.3}px ${size * 0.8}px`, boxShadow: "0 8px 0 rgba(0,0,0,.25)", whiteSpace: "nowrap", ...style,
    }}
  >
    {label}
  </div>
);
