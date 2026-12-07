import React from "react";
import { ACCENT, type Accent, C, UI } from "../theme";
import { useCam, useBeat } from "./ctx";
import { rnd, sp, useSp } from "./motion";

const SLICES = 22;

// A card with real thickness: SLICES stacked rounded plates form the edge, so the side catches the
// light as the camera orbits. A soft specular band slides across the face with the camera angle.
// No overflow/filter/opacity on anything between the face and `Lift` children, or the 3D flattens.
export const Card3D: React.FC<{
  w: number; h: number; accent?: Accent; thickness?: number; radius?: number; tilt?: [number, number, number];
  face?: string; edge?: string; border?: string; children?: React.ReactNode;
}> = ({ w, h, accent = "blue", thickness = 56, radius = 52, tilt = [3, -7, 0], face, edge, border, children }) => {
  const cam = useCam();
  const a = ACCENT[accent];
  const sweep = 50 + cam.ry * 7 + cam.rx * 3;
  return (
    <div style={{ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, transformStyle: "preserve-3d", transform: `rotateX(${tilt[0]}deg) rotateY(${tilt[1]}deg) rotateZ(${tilt[2]}deg)` }}>
      <div style={{ position: "absolute", left: w * 0.06, width: w * 0.88, top: h - 50, height: 100, transform: `rotateX(90deg) translateZ(${-thickness - 6}px)`, borderRadius: "50%", background: `radial-gradient(ellipse, ${a.face}66 0%, rgba(0,0,0,.45) 40%, transparent 72%)`, filter: "blur(16px)" }} />
      {Array.from({ length: SLICES }).map((_, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, borderRadius: radius, background: edge ?? `linear-gradient(180deg, ${a.deep}, #0b0f38)`, transform: `translateZ(${-((i + 1) / SLICES) * thickness}px)`, boxShadow: i % 4 === 0 ? `inset 0 0 0 3px ${a.face}40` : undefined }} />
      ))}
      <div
        style={{
          position: "absolute", inset: 0, borderRadius: radius, transformStyle: "preserve-3d",
          background: `linear-gradient(112deg, transparent ${sweep - 22}%, rgba(255,255,255,.2) ${sweep}%, transparent ${sweep + 16}%), ${face ?? `linear-gradient(160deg, ${C.panelHi} 0%, ${C.panel} 55%, #131a58 100%)`}`,
          boxShadow: `inset 0 0 0 3px ${border ?? "rgba(255,255,255,.2)"}, inset 0 6px 0 rgba(255,255,255,.14), inset 0 -10px 30px rgba(0,0,0,.28)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Pops a child off the card surface to a height `z` (px) with a springy entrance.
export const Lift: React.FC<{ z?: number; delay?: number; from?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ z = 30, delay = 0, from = -240, style, children }) => {
  const s = useSp(delay);
  return (
    <div style={{ transformStyle: "preserve-3d", opacity: Math.min(1, s * 3), transform: `translateZ(${from + (z - from) * s}px) scale(${0.72 + 0.28 * s})`, ...style }}>{children}</div>
  );
};

// Chunky pill / button with a solid underside, reads as a physical key.
export const Chip3D: React.FC<{ label: string; bg: string; fg?: string; size?: number; under?: string; style?: React.CSSProperties }> = ({ label, bg, fg = C.ink, size = 44, under = "rgba(0,0,0,.35)", style }) => (
  <div style={{ fontFamily: UI, fontWeight: 800, fontSize: size, color: fg, background: bg, borderRadius: 999, padding: `${size * 0.28}px ${size * 0.8}px`, boxShadow: `0 ${Math.round(size * 0.2)}px 0 ${under}, inset 0 3px 0 rgba(255,255,255,.35)`, whiteSpace: "nowrap", ...style }}>{label}</div>
);

// Particle burst in 3D: sparks fly out and toward the camera. Only fired on a real reveal.
export const Burst3D: React.FC<{ at: number; color: string; n?: number; spread?: number; style?: React.CSSProperties }> = ({ at, color, n = 16, spread = 330, style }) => {
  const { t } = useBeat();
  const d = t - at;
  if (d < 0 || d > 0.9) return null;
  const p = d / 0.9;
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformStyle: "preserve-3d", pointerEvents: "none", ...style }}>
      {Array.from({ length: n }).map((_, i) => {
        const ang = (i / n) * Math.PI * 2 + rnd(i) * 0.5;
        const dist = spread * e * (0.5 + rnd(i + 3) * 0.7);
        const size = 12 + rnd(i + 5) * 20;
        return (
          <div key={i} style={{ position: "absolute", left: -size / 2, top: -size / 2, width: size, height: size, borderRadius: rnd(i + 8) > 0.5 ? "50%" : size * 0.25, background: i % 3 === 0 ? C.cream : color, opacity: 1 - p * p, transform: `translate3d(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist + p * p * 80}px, ${120 * e * (0.4 + rnd(i + 2))}px) rotate(${p * 240}deg) scale(${1 - p * 0.5})` }} />
        );
      })}
    </div>
  );
};

// Expanding ring on the card surface (reveal shockwave).
export const Ring3D: React.FC<{ at: number; color: string; size?: number }> = ({ at, color, size = 520 }) => {
  const { t } = useBeat();
  const d = t - at;
  if (d < 0 || d > 0.6) return null;
  const p = d / 0.6;
  const s = size * (0.3 + (1 - Math.pow(1 - p, 3)));
  return <div style={{ position: "absolute", left: -s / 2, top: -s / 2, width: s, height: s, borderRadius: "50%", border: `${14 * (1 - p) + 2}px solid ${color}`, opacity: 1 - p, pointerEvents: "none" }} />;
};

export { sp };
