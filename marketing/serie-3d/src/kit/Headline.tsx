import React from "react";
import { ACCENT, type Accent, C, DISPLAY, UI } from "../theme";
import { useCam, useBeat } from "./ctx";
import { sp } from "./motion";

// `*word*` marks the accent word. Lettering is real geometry: it sits 90px in front of the card
// and gets a stacked extrusion whose direction follows the camera.
const parse = (line: string) => line.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((chunk) => {
  const hl = chunk.startsWith("*");
  return chunk.replace(/\*/g, "").split(" ").filter(Boolean).map((w) => ({ w, hl }));
});

export const Headline: React.FC<{ kicker?: string; lines: string[]; accent: Accent }> = ({ kicker, lines, accent }) => {
  const { t } = useBeat();
  const cam = useCam();
  const a = ACCENT[accent];
  const longest = Math.max(...lines.map((l) => l.replace(/\*/g, "").length));
  const size = Math.min(138, Math.floor(930 / (longest * 0.47)));
  const ox = 1.2 - cam.ry * 0.22;
  const oy = 1.7 + cam.rx * 0.2;
  const depthShadow = Array.from({ length: 13 }, (_, i) => `${(ox * (i + 1)).toFixed(1)}px ${(oy * (i + 1)).toFixed(1)}px 0 ${i < 11 ? "#0d1245" : "#070a26"}`).join(",");
  const ks = sp(t, { damping: 16, stiffness: 120 });
  let wi = 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 235, textAlign: "center", transformStyle: "preserve-3d", transform: "translateZ(90px)" }}>
      {kicker && (
        <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 34, letterSpacing: 9, color: a.face, opacity: ks, transform: `translateY(${(1 - ks) * 24}px)`, marginBottom: 6, textShadow: "0 3px 0 #070a26" }}>{kicker.toUpperCase()}</div>
      )}
      {lines.map((line, li) => (
        <div key={li} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.0, transformStyle: "preserve-3d", display: "flex", justifyContent: "center", gap: size * 0.3, flexWrap: "nowrap" }}>
          {parse(line).map(({ w, hl }, i) => {
            const s = sp(t - 0.08 - wi++ * 0.075, { damping: 12, stiffness: 150, mass: 0.7 });
            const fill = hl ? `linear-gradient(180deg, #fff6d8 0%, ${a.face} 48%, ${a.face} 100%)` : `linear-gradient(180deg, #ffffff 0%, ${C.cream} 55%, #f3dca6 100%)`;
            return (
              <span key={i} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, s * 2.5), transform: `translateZ(${(1 - s) * -420}px) rotateX(${(1 - s) * 55}deg) scale(${hl ? 1 + 0.06 * s : 1})`, transformOrigin: "50% 100%" }}>
                <span aria-hidden style={{ position: "absolute", left: 0, top: 0, color: hl ? a.deep : "#3a3f86", textShadow: depthShadow + ", 0 36px 40px rgba(0,0,0,.45)" }}>{w}</span>
                <span style={{ position: "relative", background: fill, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
