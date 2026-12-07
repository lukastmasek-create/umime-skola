import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACCENT, type Accent, C, FPS, H, W } from "../theme";
import { CamCtx } from "./ctx";
import { clamp01, easeOut, rnd } from "./motion";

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
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 42%, #232d8c 0%, #131950 46%, #080b2a 100%)" }}>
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

// Depth cue: dust on 3 depth planes. Near dust slides further than far dust when the camera orbits.
const Dust: React.FC<{ ry: number; z: number }> = ({ ry, z }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 54 }).map((_, i) => {
        const depth = (i % 3) / 2; // 0 far .. 1 near
        const size = 3 + depth * 7 + rnd(i + 4) * 3;
        const x = rnd(i) * (W + 200) - 100 - ry * (10 + depth * 46) - z * (0.04 + depth * 0.18) * (rnd(i + 1) - 0.5) * 4;
        const rise = (t * (8 + depth * 26) + rnd(i + 2) * H) % (H + 120);
        const y = H + 60 - rise;
        const tw = 0.45 + 0.4 * Math.sin(t * (0.8 + rnd(i + 7)) + i);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: i % 5 === 0 ? C.yellow : C.cream, opacity: tw * (0.18 + depth * 0.4), filter: depth > 0.9 ? "blur(1.5px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

// Floor grid, scrolls with the camera dolly: sells forward motion and anchors the card.
const Floor: React.FC<{ z: number; accent: string }> = ({ z, accent }) => {
  const t = useCurrentFrame() / FPS;
  const off = (t * 40 + z * 0.8) % 110;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, height: 500, overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, transparent, #000 40%)", maskImage: "linear-gradient(180deg, transparent, #000 40%)" }}>
      <div
        style={{
          position: "absolute", left: -2000, right: -2000, top: 0, height: 4000,
          transform: "perspective(520px) rotateX(72deg)", transformOrigin: "50% 0%",
          backgroundImage: `linear-gradient(${accent}55 3px, transparent 3px), linear-gradient(90deg, ${accent}44 3px, transparent 3px)`,
          backgroundSize: "110px 110px", backgroundPosition: `0 ${off}px`,
        }}
      />
    </div>
  );
};

export const Stage: React.FC<{ cuts: number[]; accents: Accent[]; kicks: number[]; children: React.ReactNode }> = ({ cuts, accents, kicks, children }) => {
  const t = useCurrentFrame() / FPS;
  const cam = cameraAt(t, cuts, kicks);
  let idx = 0;
  cuts.forEach((c, i) => {
    if (t >= c) idx = i;
  });
  return (
    <AbsoluteFill>
      <Backdrop cuts={cuts} accents={accents} />
      <Dust ry={cam.ry} z={cam.z} />
      <Floor z={cam.z} accent={ACCENT[accents[idx]].face} />
      <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 52%" }}>
        <CamCtx.Provider value={{ rx: cam.rx, ry: cam.ry, z: cam.z }}>
          <AbsoluteFill style={{ transformStyle: "preserve-3d", transformOrigin: "540px 1050px", transform: `translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.roll}deg)` }}>
            {children}
          </AbsoluteFill>
        </CamCtx.Provider>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(4,6,24,.55) 100%)" }} />
    </AbsoluteFill>
  );
};
