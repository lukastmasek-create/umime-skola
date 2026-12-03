import React from "react";
import { interpolate, Easing, AbsoluteFill } from "remotion";
import { C, heading, body, useCurrentFrame } from "./theme";

export const smooth = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Overlay wrapper: smooth enter, smooth exit */
export const Pop: React.FC<{ dur: number; inF?: number; outF?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ dur, inF = 16, outF = 12, children, style }) => {
  const f = useCurrentFrame();
  const tin = interpolate(f, [0, inF], [0, 1], { ...clamp, easing: smooth });
  const tout = interpolate(f, [dur - outF, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: tin * (1 - tout), transform: `translateY(${(1 - tin) * 60 - tout * 50}px) scale(${0.92 + 0.08 * tin + tout * 0.06})`, filter: `blur(${(1 - tin) * 12 + tout * 10}px)`, ...style }}>{children}</AbsoluteFill>
  );
};

/** Masked kinetic words: slide up out of a clip box with a slight tilt */
export const Mask: React.FC<{ text: string; size?: number; color?: string; delay?: number; stagger?: number; glow?: boolean; align?: "center" | "left"; font?: string }> = ({ text, size = 120, color = C.white, delay = 0, stagger = 4, glow = true, align = "center", font = heading }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", gap: `0 ${size * 0.24}px`, fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.05, color, textAlign: align }}>
      {text.split(" ").map((w, i) => {
        const p = interpolate(f - delay - i * stagger, [0, 24], [0, 1], { ...clamp, easing: smooth });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: `${size * 0.08}px ${size * 0.04}px ${size * 0.16}px`, margin: `${-size * 0.08}px ${-size * 0.04}px ${-size * 0.16}px` }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 125}%) rotate(${(1 - p) * 7}deg)`, transformOrigin: "0% 100%", textShadow: glow ? `-3px 0 0 rgba(255,40,100,0.5), 3px 0 0 rgba(0,200,255,0.5), 0 0 26px ${color}88, 0 0 80px ${color}44, 0 6px 0 rgba(0,0,0,0.22)` : "0 6px 0 rgba(0,0,0,0.22)" }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Blobs: React.FC = () => {
  const f = useCurrentFrame();
  const g = (x: number, y: number, c: string, r: number) => `radial-gradient(circle at ${x}% ${y}%, ${c} 0%, transparent ${r}%)`;
  return (
    <AbsoluteFill style={{ background: `${g(30 + Math.sin(f / 70) * 18, 25 + Math.cos(f / 90) * 12, "rgba(90,70,255,0.45)", 45)}, ${g(75 + Math.cos(f / 80) * 15, 70 + Math.sin(f / 60) * 12, "rgba(255,90,140,0.30)", 42)}, ${g(50 + Math.sin(f / 110) * 20, 95, "rgba(40,200,255,0.25)", 40)}, ${C.bg}` }} />
  );
};

export const Flash: React.FC<{ at: number; color?: string }> = ({ at, color = "#ffffff" }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [at, at + 3, at + 18], [0, 0.55, 0], clamp);
  const s = interpolate(f, [at, at + 18], [0.3, 2.2], { ...clamp, easing: smooth });
  return <AbsoluteFill style={{ opacity: a, background: `radial-gradient(circle at 50% 50%, ${color} 0%, transparent ${s * 28}%)`, mixBlendMode: "screen" }} />;
};

export const Tag: React.FC<{ text: string; color: string; size?: number }> = ({ text, color, size = 40 }) => (
  <span style={{ display: "inline-block", padding: `${size * 0.28}px ${size * 0.7}px`, borderRadius: 999, background: `${color}26`, border: `3px solid ${color}`, color, fontFamily: heading, fontWeight: 800, fontSize: size, boxShadow: `0 0 30px ${color}44` }}>{text}</span>
);
export const Small: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.muted, size = 38 }) => (
  <div style={{ fontFamily: body, fontWeight: 700, fontSize: size, color, textAlign: "center", letterSpacing: 1 }}>{children}</div>
);
