import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACCENT, type Accent, FPS, W } from "../theme";
import { CamCtx } from "./ctx";
import { clamp01, easeOut } from "./motion";

// What the camera does, and why:
//  - slow orbit around the card, so edges, highlights and the floor parallax keep reading as 3D
//  - a short pull-back-then-settle dolly on every cut, so each new beat arrives with weight
//  - a small push + roll on kick times (reveals, correct answers), the only "impact" moves
const hump = (d: number) => (d < 0 ? 0 : d < 0.16 ? easeOut(d / 0.16) : Math.exp(-(d - 0.16) * 5.5));

export function cameraAt(t: number, cuts: number[], kicks: number[]) {
  let z = 0;
  let roll = 0;
  let last = 0;
  cuts.forEach((c, i) => {
    if (t >= c) {
      last = i;
      z = -150 * hump(t - c);
    }
  });
  const end = cuts[last + 1] ?? t + 3;
  z += 34 * clamp01((t - cuts[last]) / Math.max(0.5, end - cuts[last]));
  kicks.forEach((k, i) => {
    const d = t - k;
    if (d >= 0 && d < 1) {
      const v = Math.exp(-d * 7);
      z += 70 * v;
      roll += (i % 2 ? -1 : 1) * 1.1 * v;
    }
  });
  return {
    rx: -2 + Math.cos(t * 0.37) * 2.2,
    ry: Math.sin(t * 0.5) * 8.5,
    z,
    roll,
  };
}

const Backdrop: React.FC<{ cuts: number[]; accents: Accent[] }> = ({ cuts, accents }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 75% at 50% 45%, #1f2a86 0%, #141b5a 55%, #0d1243 100%)" }}>
      {accents.map((a, i) => {
        const start = cuts[i];
        const nextStart = cuts[i + 1] ?? Infinity;
        const on = easeOut((t - start) / 0.5);
        const off = t > nextStart ? 1 - easeOut((t - nextStart) / 0.5) : 1;
        const op = t >= start ? on * off : 0;
        if (op <= 0.001) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: W / 2 - 900, top: 1050 - 900, width: 1800, height: 1800, borderRadius: "50%",
              background: `radial-gradient(circle, ${ACCENT[a].face}3d 0%, ${ACCENT[a].face}00 62%)`, opacity: op,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Stage: React.FC<{ cuts: number[]; accents: Accent[]; kicks: number[]; children: React.ReactNode }> = ({ cuts, accents, kicks, children }) => {
  const t = useCurrentFrame() / FPS;
  const cam = cameraAt(t, cuts, kicks);
  return (
    <AbsoluteFill>
      <Backdrop cuts={cuts} accents={accents} />
      <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 52%" }}>
        <CamCtx.Provider value={{ rx: cam.rx, ry: cam.ry, z: cam.z }}>
          <AbsoluteFill style={{ transformStyle: "preserve-3d", transformOrigin: "540px 1050px", transform: `translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.roll}deg)` }}>
            {children}
          </AbsoluteFill>
        </CamCtx.Provider>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 90% at 50% 50%, transparent 62%, rgba(6,8,32,.35) 100%)" }} />
    </AbsoluteFill>
  );
};
