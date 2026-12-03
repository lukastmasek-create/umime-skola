import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing } from "remotion";
import { useCurrentFrame } from "./theme";
import { clamp } from "./fx";

const r = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Handheld camera + impact shake + slow push-in; film overlays on top */
export const Cinema: React.FC<{ total: number; impacts: number[]; children: React.ReactNode; warm?: number }> = ({ total, impacts, children, warm = 0.5 }) => {
  const f = useCurrentFrame();
  const amp = impacts.reduce((m, t) => (f >= t ? Math.max(m, 16 * Math.exp(-(f - t) / 6)) : m), 0);
  const dx = Math.sin(f / 9) * 2.6 + Math.sin(f / 4.1) * 1.1 + Math.sin(f * 2.3) * amp;
  const dy = Math.cos(f / 11) * 2.4 + Math.cos(f / 4.7) * 1.0 + Math.cos(f * 2.9) * amp;
  const rot = Math.sin(f / 19) * 0.22 + Math.sin(f * 1.7) * amp * 0.05;
  const push = interpolate(f, [0, total], [1.045, 1.12], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const punch = impacts.reduce((m, t) => (f >= t ? Math.max(m, 0.045 * Math.exp(-(f - t) / 9)) : m), 0);
  const fade = interpolate(f, [0, 16, total - 8, total], [1, 0, 0, 1], clamp);
  const rayA = Math.sin(f / 55) * 7;
  return (
    <AbsoluteFill style={{ background: "#05041a", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${push + punch})` }}>{children}</AbsoluteFill>

      {/* god rays from the top */}
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${-22 + rayA}deg at 50% -8%, rgba(255,225,170,0) 0deg 6deg, rgba(255,225,170,0.20) 8deg 10deg, rgba(255,225,170,0) 12deg 17deg)`, WebkitMaskImage: "linear-gradient(180deg,#000 0%,transparent 62%)", maskImage: "linear-gradient(180deg,#000 0%,transparent 62%)", mixBlendMode: "screen", opacity: 0.55, filter: "blur(10px)" }} />
      {/* drifting light leak */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at ${20 + Math.sin(f / 90) * 18}% ${85 - Math.cos(f / 70) * 8}%, rgba(255,120,60,${0.35 * warm}) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at ${85 - Math.sin(f / 80) * 14}% 12%, rgba(80,170,255,${0.30 * warm}) 0%, transparent 70%)`, mixBlendMode: "screen" }} />
      {/* dust */}
      <AbsoluteFill style={{ mixBlendMode: "screen" }}>
        {Array.from({ length: 46 }).map((_, i) => {
          const d = r(i, 1), sz = 2 + d * 8, sp = 0.25 + d * 1.3;
          const x = (r(i, 2) * 1180 - 50 + Math.sin(f / (40 + i) + i) * 30 * d) % 1180;
          const y = ((r(i, 3) * 2100 - f * sp * 1.4) % 2100 + 2100) % 2100 - 90;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (18 + i % 7) + i));
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: "50%", background: i % 3 ? "#fff3d6" : "#bfe3ff", opacity: tw * (0.25 + d * 0.5), filter: `blur(${d > 0.7 ? (d - 0.6) * 8 : 0}px)` }} />;
        })}
      </AbsoluteFill>
      {/* teal-orange grade */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,110,150,0.34) 0%, rgba(40,20,90,0.10) 50%, rgba(255,130,50,0.30) 100%)", mixBlendMode: "soft-light" }} />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 50%, transparent 40%, rgba(2,1,14,0.78) 100%)" }} />
      {/* grain */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("noise.png")})`, backgroundSize: "256px 256px", backgroundPosition: `${Math.floor(r(f, 9) * 256)}px ${Math.floor(r(f, 5) * 256)}px`, mixBlendMode: "overlay", opacity: 0.2 }} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

/** expanding shock ring */
export const Shock: React.FC<{ at: number; x?: number; y?: number; color?: string; max?: number }> = ({ at, x = 540, y = 960, color = "#ffe9b0", max = 1500 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 30) return null;
  const k = Easing.out(Easing.cubic)(t / 30), s = 80 + k * max;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", border: `${Math.max(2, 26 * (1 - k))}px solid ${color}`, opacity: (1 - k) * 0.9, filter: "blur(2px)", boxShadow: `0 0 60px ${color}88, inset 0 0 60px ${color}55`, pointerEvents: "none" }} />;
};

/** anamorphic horizontal flare */
export const Streak: React.FC<{ at: number; y?: number; color?: string }> = ({ at, y = 960, color = "#8fd0ff" }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 26) return null;
  const k = Easing.out(Easing.cubic)(t / 26);
  return <div style={{ position: "absolute", left: 540 - 760 * k, top: y - 7, width: 1520 * k, height: 14, borderRadius: 7, background: `linear-gradient(90deg, transparent, ${color}, #fff, ${color}, transparent)`, opacity: (1 - k) * 0.95, filter: "blur(3px)", boxShadow: `0 0 50px ${color}`, mixBlendMode: "screen", pointerEvents: "none" }} />;
};
