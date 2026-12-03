import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, Easing, staticFile } from "remotion";
import { C, heading, useCurrentFrame } from "./theme";
import { Flash, Mask, Pop, Tag, smooth, clamp } from "./fx";
import { DepthBg, Track } from "./depth";
import { Cinema, Shock, Streak } from "./cine";
import { HeroIcon, MathIcon, BookIcon, AtomIcon, FlaskIcon, HourglassIcon, GlobeIcon, FlowerIcon, NotesIcon, ScalesIcon, BubbleIcon } from "./icons";
import { M3 } from "./timing3";

export const V3_TOTAL = 600;

const SUBJ = [
  { n: "Matematika", c: C.yellow, I: MathIcon },
  { n: "Čeština", c: C.coral, I: BookIcon },
  { n: "Fyzika", c: C.blue, I: AtomIcon },
  { n: "Chemie", c: C.green, I: FlaskIcon },
  { n: "Dějepis", c: "#ffb35a", I: HourglassIcon },
  { n: "Zeměpis", c: "#4aa3ff", I: GlobeIcon },
  { n: "Přírodopis", c: "#ff8fb8", I: FlowerIcon },
  { n: "Hudebka", c: C.violet, I: NotesIcon },
  { n: "Občanská výchova", c: "#ffd24d", I: ScalesIcon },
];
const LANG = [
  { n: "Angličtina", g: "Hello", c: "#3a8dff", d: "#2461c4" },
  { n: "Němčina", g: "Hallo", c: "#ff8a3c", d: "#c4601f" },
  { n: "Francouzština", g: "Bonjour", c: "#e8404a", d: "#a82a33" },
  { n: "Španělština", g: "Hola", c: "#e6a800", d: "#a87a00" },
  { n: "Ruština", g: "Привет", c: "#17a864", d: "#0d7a47" },
];

const E = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const SF = M3.subj, LF = M3.lang;

const Climb: React.FC = () => {
  const f = useCurrentFrame() + (M3.od - 6); // absolute frame (we live inside a Sequence)
  const t0 = M3.od - 6, X0 = 90, W = 100, RISE = 82, BASE = 1580;
  const pos = interpolate(f, [M3.od - 2, M3.maturita - 2], [0, 8], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const i = Math.min(8, Math.floor(pos)), fr = pos - i;
  const hop = Math.abs(Math.sin(fr * Math.PI)) * 46 * (pos < 8 ? 1 : 0);
  const stepTop = (k: number) => BASE - (k + 1) * RISE;
  const x = X0 + (pos < 8 ? i + fr : 8) * W + 50;
  const y = stepTop(Math.min(8, Math.round(pos < 8 ? i + Math.min(1, fr * 1.6) : 8))) + 4 - hop;
  const win = interpolate(f, [M3.maturita, M3.maturita + 14], [0, 1], { ...clamp, easing: smooth });
  const cols = ["#3a8dff", "#3fb0ff", "#2fd0c0", "#3ddc97", "#8be05a", "#ffd24d", "#ffb347", "#ff8a5c", "#ff5a7a"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X0 + 8 * W + 50, top: stepTop(8), width: 0, height: 0, opacity: win }}>
        <div style={{ position: "absolute", left: -900, top: -900, width: 1800, height: 1800, background: "repeating-conic-gradient(from 0deg, rgba(255,230,160,0.0) 0deg 9deg, rgba(255,230,160,0.35) 11deg 13deg, rgba(255,230,160,0) 15deg 22deg)", WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 65%)", maskImage: "radial-gradient(circle, #000 0%, transparent 65%)", transform: `rotate(${f * 0.8}deg)`, mixBlendMode: "screen" }} />
      </div>
      {cols.map((c, k) => {
        const p = interpolate(f - t0 - k * 1.5, [0, 10], [0, 1], { ...clamp, easing: smooth });
        return (
          <div key={k} style={{ position: "absolute", left: X0 + k * W, top: stepTop(k) + (1 - p) * 120, width: W + 1, height: BASE - stepTop(k) + 400, opacity: p, background: `linear-gradient(180deg, ${c}, ${c}aa 40%, ${c}22)`, borderTop: "10px solid rgba(255,255,255,0.55)", borderRadius: "10px 10px 0 0", boxShadow: "0 -6px 30px rgba(0,0,0,0.25)" }}>
            <div style={{ textAlign: "center", marginTop: 12, fontFamily: heading, fontWeight: 800, fontSize: 44, color: "#1b1740", opacity: 0.8 }}>{k + 1}</div>
          </div>
        );
      })}
      {/* flag on the summit */}
      <div style={{ position: "absolute", left: X0 + 8 * W + 70, top: stepTop(8) - 190 * win, width: 8, height: 190 * win, background: "#e8e0ff", borderRadius: 4 }} />
      <div style={{ position: "absolute", left: X0 + 8 * W + 78, top: stepTop(8) - 190 * win, width: 120 * win, height: 80, background: "#ff5a3c", clipPath: "polygon(0 0,100% 50%,0 100%)", transform: `skewY(${Math.sin(f / 4) * 6}deg)` }} />
      <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-100%)", zIndex: 5 }}>
        <HeroIcon phase={f / 2.2} cheer={win > 0.3 ? 1 : 0} size={250} />
      </div>
    </AbsoluteFill>
  );
};

const CoursesInner: React.FC = () => {
  const f = useCurrentFrame();
  // subject carousel index (continuous: always gliding from word to word)
  const aS = interpolate(f, [SF[0] - 30, ...SF.map((x) => x - 3), M3.jazyky - 6, M3.jazyky + 16], [-1.3, ...SF.map((_, i) => i), 8, 9.6], E);
  const alphaS = interpolate(f, [SF[0] - 34, SF[0] - 8, M3.jazyky - 4, M3.jazyky + 14], [0, 1, 1, 0], clamp);
  const aL = interpolate(f, [M3.jazyky + 6, ...LF.map((x) => x - 3), M3.od - 6, M3.od + 14], [-1.3, ...LF.map((_, i) => i), 4, 5.6], E);
  const alphaL = interpolate(f, [M3.jazyky + 4, LF[0] - 12, M3.od - 8, M3.od + 10], [0, 1, 1, 0], clamp);
  const shift = -(aS * 70 + aL * 70) - f * 0.6;
  const zoom = 1 + interpolate(f, [0, V3_TOTAL], [0, 0.06], clamp);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #2f2a8f 0%, ${C.bg} 72%)` }}>
      <Audio src={staticFile("voiceover-courses.mp3")} />
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}><DepthBg shift={shift} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(5,4,25,0.55) 100%)" }} />

      <Track a={aS} alpha={alphaS} items={SUBJ.map(({ I }, i) => <I key={i} f={f + i * 13} />)} />
      <Track a={aL} alpha={alphaL} spacing={640} cy={880} items={LANG.map((l, i) => <BubbleIcon key={i} f={f + i * 9} text={l.g} color={l.c} dark={l.d} />)} />

      {/* hook */}
      <Sequence from={0} durationInFrames={52}><Pop dur={52} outF={10} inF={12}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 14, flexDirection: "column" }}>
          <Mask text="Co se u nás" size={120} color={C.white} delay={1} stagger={3} />
          <Mask text="dá učit?" size={190} color={C.yellow} delay={6} stagger={3} />
        </AbsoluteFill>
      </Pop></Sequence>
      <Sequence from={M3.vsechno - 3} durationInFrames={SF[0] - M3.vsechno + 8}><Pop dur={SF[0] - M3.vsechno + 8} inF={8} outF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Mask text="Všechno!" size={240} color={C.coral} delay={0} /></AbsoluteFill>
      </Pop></Sequence>
      <Flash at={M3.vsechno - 1} color="#ff9c7a" />

      {/* subject names */}
      {SUBJ.map(({ n, c }, i) => {
        const from = SF[i] - 3, next = i < SUBJ.length - 1 ? SF[i + 1] - 3 : M3.jazyky - 4;
        const dur = next - from + 4;
        return (
          <Sequence key={n} from={from} durationInFrames={dur}><Pop dur={dur} inF={9} outF={8}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
              <Mask text={n} size={n.length > 12 ? 118 : 150} color={c} delay={0} stagger={3} />
            </AbsoluteFill>
          </Pop></Sequence>
        );
      })}

      {/* languages */}
      <Sequence from={M3.jazyky - 3} durationInFrames={M3.od - M3.jazyky + 2}><Pop dur={M3.od - M3.jazyky + 2} inF={12} outF={10}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 200 }}><Mask text="Jazyky" size={160} color={C.green} delay={0} /></AbsoluteFill>
      </Pop></Sequence>
      {LANG.map((l, i) => {
        const from = LF[i] - 3, next = i < LANG.length - 1 ? LF[i + 1] - 3 : M3.od - 4;
        const dur = next - from + 3;
        return (
          <Sequence key={l.n} from={from} durationInFrames={dur}><Pop dur={dur} inF={8} outF={8}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}><Tag text={l.n} color={l.c} size={78} /></AbsoluteFill>
          </Pop></Sequence>
        );
      })}

      {/* grades: determination climb */}
      <Sequence from={M3.od - 6} durationInFrames={M3.ucime - M3.od + 4}><Pop dur={M3.ucime - M3.od + 4} inF={8} outF={8}>
        <AbsoluteFill>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, flexDirection: "column", gap: 0 }}>
            <Mask text="Od 1. třídy" size={124} color={C.yellow} delay={0} stagger={3} />
            <Mask text="až po maturitu" size={112} color={C.coral} delay={M3.maturita - M3.od - 2} stagger={3} />
          </AbsoluteFill>
          <Climb />
        </AbsoluteFill>
      </Pop></Sequence>
      <Shock at={M3.vsechno - 1} y={820} color="#ffb08a" />
      <Streak at={M3.vsechno - 1} y={820} color="#ffb08a" />
      <Shock at={M3.maturita} x={90 + 8 * 100 + 50} y={850} color="#ffe9b0" max={1800} />
      <Streak at={M3.maturita} y={850} color="#ffe9b0" />
      <Streak at={M3.objev - 2} y={900} color="#8fd0ff" />

      {/* outro */}
      <Sequence from={M3.ucime - 8} durationInFrames={V3_TOTAL - M3.ucime + 8}>
        <Pop dur={V3_TOTAL - M3.ucime + 8} inF={14} outF={1}>
          <AbsoluteFill style={{ background: "rgba(13,11,46,0.72)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 54 }}>
            <Img src={staticFile("logo-tmave.svg")} style={{ width: 880, filter: "drop-shadow(0 10px 40px rgba(90,184,255,0.5))" }} />
            <div style={{ textAlign: "center" }}>
              <Mask text="Objev svět," size={124} color={C.yellow} delay={M3.objev - M3.ucime + 6} stagger={4} />
              <div style={{ height: 10 }} />
              <Mask text="kde učení baví" size={124} color={C.green} delay={M3.objev - M3.ucime + 16} stagger={4} />
            </div>
            <Mask text="ucimesehrou.org" size={72} color={C.white} delay={M3.objev - M3.ucime + 40} glow={false} />
          </AbsoluteFill>
        </Pop>
      </Sequence>
    </AbsoluteFill>
  );
};

export const Courses: React.FC = () => (
  <Cinema total={V3_TOTAL} impacts={[M3.vsechno - 1, M3.maturita, M3.objev - 2]}><CoursesInner /></Cinema>
);
