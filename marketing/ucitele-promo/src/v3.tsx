import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, Easing, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { C, heading, useCurrentFrame } from "./theme";
import { Blobs, Flash, Mask, Pop, Tag, Small, smooth, clamp } from "./fx";
import { StarField } from "./cam";
import { MathBlocks, BookPencil, Atom, Flask, Globe, Hourglass, Flower, Notes, Bubble } from "./models";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

export const V3_TOTAL = 600;
const B0 = 84, B1 = 336;      // corridor
const C0 = 336, C1 = 462;     // languages
const D1 = 540;               // grades end

const SUBJ = [
  { n: "Matematika", c: C.yellow, M: MathBlocks },
  { n: "Čeština", c: C.coral, M: BookPencil },
  { n: "Fyzika", c: C.blue, M: Atom },
  { n: "Chemie", c: C.green, M: Flask },
  { n: "Dějepis", c: "#ffb35a", M: Hourglass },
  { n: "Zeměpis", c: "#4aa3ff", M: Globe },
  { n: "Přírodopis", c: "#ff8fb8", M: Flower },
  { n: "Hudebka", c: C.violet, M: Notes },
];
const LANG = [
  { n: "Angličtina", g: "Hello", c: "#3a8dff" },
  { n: "Němčina", g: "Hallo", c: "#ff8a3c" },
  { n: "Francouzština", g: "Bonjour", c: "#e8404a" },
  { n: "Španělština", g: "Hola", c: "#ffb800" },
  { n: "Ruština", g: "Привет", c: "#17a864" },
];

const Z0 = 6, Z_STEP = 6.2;
const objZ = (i: number) => -(10 + i * Z_STEP);
const camZ = (f: number) => {
  const u = interpolate(f, [B0 - 30, B1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return Z0 + (objZ(7) + 5.5 - Z0) * u;
};
const passFrame = (i: number) => { for (let f = B0 - 30; f <= B1; f++) if (camZ(f) <= objZ(i) + 8.2) return f; return B1; };
const END_Z = objZ(7) + 5.5;

const Cam: React.FC = () => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  let pos: [number, number, number], yaw = 0, roll = 0, fov = 58;
  if (f < B1) {
    const z = camZ(f);
    pos = [Math.sin(f / 26) * 0.55, Math.cos(f / 31) * 0.3, z];
    roll = Math.sin(f / 40) * 0.05; fov = 58 + interpolate(f, [B0 - 30, B0 + 40, B1 - 40, B1], [0, 10, 10, 0], clamp);
  } else if (f < C1) {
    const k = (f - C0) / ((C1 - C0) / 5);
    const i = Math.min(4, Math.floor(k)); const fr = k - i;
    const ease = interpolate(fr, [0.3, 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    yaw = ((i + ease) * 72 * Math.PI) / 180;
    pos = [0, 0.1, END_Z]; fov = 62; roll = Math.sin(f / 18) * 0.04;
  } else {
    const t = interpolate(f, [C1, D1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    yaw = ((5 + 0) * 72 * Math.PI) / 180 + t * 0.0;
    pos = [Math.sin(t * 1.4) * 1.2, 0.3, END_Z + t * 7]; fov = 62 - t * 6;
  }
  pc.position.set(...pos);
  pc.rotation.set(0, 0, 0);
  pc.lookAt(pos[0] + Math.sin(yaw) * 10, pos[1], pos[2] - Math.cos(yaw) * 10);
  pc.rotateZ(roll);
  if (pc.fov !== fov) { pc.fov = fov; pc.updateProjectionMatrix(); }
  return null;
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <fog attach="fog" args={["#0d0b2e", 12, 46]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} />
      <pointLight position={[-4, 2, END_Z]} intensity={60} color="#ff7a5c" />
      <pointLight position={[4, -2, END_Z - 8]} intensity={60} color="#5ab8ff" />
      <Cam />
      <StarField zMin={-80} zMax={10} n={900} />
      {SUBJ.map(({ M, n }, i) => {
        const appear = interpolate(f, [passFrame(i) - 70, passFrame(i) - 30], [0, 1], { ...clamp, easing: smooth }) * interpolate(f, [C1 - 10, C1 + 14], [1, 0], clamp);
        return <M key={n} t={f + i * 17} s={1.05 * appear} position={[i % 2 ? 1.25 : -1.25, i % 2 ? -0.35 : 0.25, objZ(i)]} />;
      })}
      {LANG.map((l, i) => {
        const a = ((i * 72) * Math.PI) / 180;
        const R = 5.2;
        const appear = interpolate(f, [C0 - 20 + i * 4, C0 + 10 + i * 4], [0, 1], { ...clamp, easing: smooth }) * interpolate(f, [C1 - 4, C1 + 22], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
        return <group key={l.n} position={[Math.sin(a) * R, 0, END_Z - Math.cos(a) * R]} rotation={[0, -a, 0]}>
          <Bubble t={f + i * 9} s={appear * 0.85} text={l.g} color={l.c} />
        </group>;
      })}
    </>
  );
};

const GradeTrack: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 46, flexDirection: "column" }}>
      <Mask text="Od 1. třídy" size={116} color={C.yellow} delay={2} />
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const on = interpolate(f, [8 + i * 4, 16 + i * 4], [0, 1], { ...clamp, easing: smooth });
          return (
            <div key={i} style={{ width: 82, height: 82, borderRadius: 26, display: "grid", placeItems: "center", fontFamily: heading, fontWeight: 800, fontSize: 48, color: on > 0.5 ? "#1b1740" : "#fff", background: `rgba(255,210,77,${0.12 + on * 0.88})`, border: `3px solid ${C.yellow}`, transform: `translateY(${(1 - on) * 40}px) scale(${0.8 + on * 0.2}) rotate(${(1 - on) * -10}deg)`, opacity: 0.4 + 0.6 * on, boxShadow: on > 0.5 ? `0 0 30px ${C.yellow}88` : "none" }}>{i + 1}</div>
          );
        })}
      </div>
      <Mask text="až po přijímačky" size={104} color={C.coral} delay={40} />
    </AbsoluteFill>
  );
};

export const Courses: React.FC = () => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const lf = (k: number) => Math.max(0, f - k);
  void lf;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Blobs />
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 58, near: 0.1, far: 120 }} style={{ position: "absolute", inset: 0 }}>
        <World />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(5,4,25,0.6) 100%)" }} />

      {/* hook */}
      <Sequence from={0} durationInFrames={80}><Pop dur={80} outF={14}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 20, flexDirection: "column" }}>
          <Mask text="Co se u nás" size={130} color={C.white} delay={2} />
          <Mask text="dá učit?" size={190} color={C.yellow} delay={12} />
        </AbsoluteFill>
      </Pop></Sequence>
      <Sequence from={62} durationInFrames={52}><Pop dur={52} inF={10} outF={14}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Mask text="Všechno!" size={250} color={C.coral} delay={0} /></AbsoluteFill>
      </Pop></Sequence>
      <Flash at={64} color="#ff9c7a" />

      {/* subject labels, lower third */}
      {SUBJ.map(({ n, c }, i) => {
        const p = passFrame(i);
        const from = Math.max(B0, p - 14);
        const nextFrom = i < SUBJ.length - 1 ? Math.max(B0, passFrame(i + 1) - 14) : B1;
        const dur = Math.max(18, Math.min(44, nextFrom - from + 8));
        return (
          <Sequence key={n} from={from} durationInFrames={dur}><Pop dur={dur} inF={12} outF={10}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
              <Mask text={n} size={150} color={c} delay={0} />
            </AbsoluteFill>
          </Pop></Sequence>
        );
      })}
      <Sequence from={B0 + 160} durationInFrames={B1 - B0 - 150}><Pop dur={B1 - B0 - 150} inF={14} outF={12} style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170 }}>
        <Small color={C.muted} size={40}>… a další předměty</Small>
      </Pop></Sequence>

      {/* languages */}
      <Sequence from={C0 - 4} durationInFrames={C1 - C0 + 12}><Pop dur={C1 - C0 + 12} inF={14} outF={12} style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170 }}>
        <Mask text="Jazyky" size={150} color={C.green} delay={0} />
      </Pop></Sequence>
      {LANG.map((l, i) => {
        const from = C0 + 4 + i * ((C1 - C0) / 5), dur = Math.round((C1 - C0) / 5) + 6;
        return (
          <Sequence key={l.n} from={Math.round(from)} durationInFrames={dur}><Pop dur={dur} inF={10} outF={8}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 240 }}>
              <Tag text={l.n} color={l.c} size={74} />
            </AbsoluteFill>
          </Pop></Sequence>
        );
      })}

      {/* grades */}
      <Sequence from={C1 - 6} durationInFrames={D1 - C1 + 14}><Pop dur={D1 - C1 + 14} inF={14} outF={14}><GradeTrack /></Pop></Sequence>

      {/* outro */}
      <Sequence from={D1 - 8} durationInFrames={V3_TOTAL - D1 + 8}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 54 }}>
          <Pop dur={V3_TOTAL - D1 + 8} inF={18} outF={1}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 54 }}>
              <Img src={staticFile("logo-tmave.svg")} style={{ width: 880, filter: "drop-shadow(0 10px 40px rgba(90,184,255,0.5))" }} />
              <div style={{ textAlign: "center" }}>
                <Mask text="Objev svět," size={124} color={C.yellow} delay={14} />
                <div style={{ height: 10 }} />
                <Mask text="kde učení baví" size={124} color={C.green} delay={26} />
              </div>
              <Mask text="ucimesehrou.org" size={72} color={C.white} delay={48} glow={false} />
            </AbsoluteFill>
          </Pop>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
