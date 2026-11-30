import React from "react";
import { interpolate, spring, useVideoConfig, Easing } from "remotion";
import { C, heading, body, useCurrentFrame } from "./theme";

export const useSp = (delay = 0, damping = 14, stiffness = 120) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness, mass: 0.8 } });
};

/** Scene wrapper: fluid fade/scale/blur in+out */
export const Scene: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const IN = 14, OUT = 14;
  const a = interpolate(f, [0, IN, dur - OUT, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = interpolate(f, [0, IN, dur - OUT, dur], [0.94, 1, 1, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const blur = (1 - a) * 18;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, transform: `scale(${s})`, filter: `blur(${blur}px)` }}>{children}</div>
  );
};

type WordProps = { text: string; color?: string; size?: number; delay?: number; glow?: boolean; align?: "center" | "left"; stagger?: number; style?: React.CSSProperties };

/** Kinetic type: words fly in with 3D rotate, overshoot and blur; letters wobble gently */
export const Kinetic: React.FC<WordProps> = ({ text, color = C.yellow, size = 120, delay = 0, glow = true, align = "center", stagger = 5, style }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", gap: `0 ${size * 0.26}px`, perspective: 900, fontFamily: heading, fontWeight: 800, fontSize: size, lineHeight: 1.0, color, textAlign: align, ...style }}>
      {words.map((w, i) => (
        <Word key={i} w={w} i={i} delay={delay + i * stagger} color={color} glow={glow} frame={frame} />
      ))}
    </div>
  );
};
const Word: React.FC<{ w: string; i: number; delay: number; color: string; glow: boolean; frame: number }> = ({ w, i, delay, color, glow, frame }) => {
  const p = useSp(delay, 11, 110);
  const y = (1 - p) * 140;
  const rx = (1 - p) * -75;
  const op = Math.min(1, p * 2.2);
  const bl = Math.max(0, (1 - p) * 14);
  const bob = Math.sin((frame + i * 9) / 16) * 4;
  return (
    <span style={{ display: "inline-block", transform: `translateY(${y + bob}px) rotateX(${rx}deg) scale(${0.7 + p * 0.3})`, opacity: op, filter: `blur(${bl}px)`, transformOrigin: "50% 100%", textShadow: glow ? `0 0 24px ${color}aa, 0 0 70px ${color}55, 0 6px 0 rgba(0,0,0,0.25)` : "none" }}>{w}</span>
  );
};

/** Letter-by-letter reveal */
export const Letters: React.FC<{ text: string; color?: string; size?: number; delay?: number }> = ({ text, color = C.white, size = 90, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", fontFamily: heading, fontWeight: 800, fontSize: size, color, perspective: 800 }}>
      {text.split("").map((ch, i) => {
        const p = interpolate(frame - delay - i * 1.4, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 60}px) rotateY(${(1 - p) * 90}deg)`, textShadow: `0 0 30px ${color}66` }}>{ch}</span>;
      })}
    </div>
  );
};

/** Glass card with 3D tilt that settles */
export const Card: React.FC<{ delay?: number; w?: number; h?: number; tilt?: number; children?: React.ReactNode; style?: React.CSSProperties; accent?: string; float?: boolean }> = ({ delay = 0, w = 860, h, tilt = 14, children, style, accent = C.blue, float = true }) => {
  const frame = useCurrentFrame();
  const p = useSp(delay, 13, 90);
  const ry = (1 - p) * 55 - (float ? Math.sin(frame / 38) * 4 : 0) + tilt * 0.3;
  const rx = (1 - p) * 25 + (float ? Math.cos(frame / 44) * 3 : 0) - tilt * 0.2;
  return (
    <div style={{ perspective: 1400 }}>
      <div style={{ width: w, height: h, borderRadius: 44, padding: 36, background: `linear-gradient(160deg, rgba(58,56,148,0.97), rgba(30,28,92,0.97))`, border: `2px solid ${C.border}`, boxShadow: `0 40px 90px rgba(0,0,0,0.5), 0 0 60px ${accent}33, inset 0 2px 0 rgba(255,255,255,0.15)`, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 220}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${0.85 + 0.15 * p})`, color: C.white, fontFamily: body, ...style }}>
        {children}
      </div>
    </div>
  );
};

export const Chip: React.FC<{ text: string; color: string; delay: number; size?: number }> = ({ text, color, delay, size = 34 }) => {
  const p = useSp(delay, 10, 160);
  return <span style={{ display: "inline-block", padding: `${size * 0.3}px ${size * 0.7}px`, borderRadius: 999, background: `${color}22`, border: `2px solid ${color}`, color, fontFamily: heading, fontWeight: 700, fontSize: size, transform: `scale(${p}) rotate(${(1 - p) * -12}deg)`, opacity: p }}>{text}</span>;
};

export const Toast: React.FC<{ delay: number; title: string; sub: string; color?: string }> = ({ delay, title, sub, color = C.green }) => {
  const p = useSp(delay, 12, 130);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "24px 34px", borderRadius: 32, background: "#fffaf0", color: "#1b1740", fontFamily: body, boxShadow: "0 24px 60px rgba(0,0,0,0.45)", transform: `translateY(${(1 - p) * 120}px) scale(${0.8 + p * 0.2})`, opacity: p }}>
      <div style={{ width: 62, height: 62, borderRadius: 31, background: color, display: "grid", placeItems: "center", color: "#fff", fontSize: 38, fontWeight: 800 }}>✓</div>
      <div><div style={{ fontFamily: heading, fontWeight: 800, fontSize: 40 }}>{title}</div><div style={{ fontSize: 26, color: "#0e7d48", fontWeight: 700 }}>{sub}</div></div>
    </div>
  );
};

export const Bar: React.FC<{ label: string; right?: string; pct: number; color: string; delay: number }> = ({ label, right, pct, color, delay }) => {
  const f = useCurrentFrame();
  const g = interpolate(f - delay, [0, 40], [0, pct], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 700, marginBottom: 10 }}><span>{label}</span><span style={{ color }}>{right}</span></div>
      <div style={{ height: 20, borderRadius: 10, background: "rgba(255,255,255,0.12)" }}><div style={{ width: `${g}%`, height: "100%", borderRadius: 10, background: color, boxShadow: `0 0 20px ${color}` }} /></div>
    </div>
  );
};

export const Label: React.FC<{ text: string; delay?: number; color?: string }> = ({ text, delay = 0, color = C.green }) => {
  const p = useSp(delay, 14, 120);
  return <div style={{ fontFamily: body, fontWeight: 700, fontSize: 34, letterSpacing: 8, textTransform: "uppercase", color, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, textAlign: "center" }}>{text}</div>;
};
