import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, Easing, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { C, heading, useCurrentFrame } from "./theme";
import { Blobs, Flash, Mask, Pop, Tag, Small, smooth, clamp } from "./fx";
import { SplineCam, StarField, type Key } from "./cam";
import { Coin, Gift, Site, Column } from "./models";

export const V4_TOTAL = 600;

const KEYS: Key[] = [
  { pos: [0, 0.3, 8], look: [0, 0, 0], fov: 55 },
  { pos: [3.2, 0.6, 3.0], look: [0, 0, -6], fov: 58, roll: 0.04 },
  { pos: [2.8, 1.0, -3.8], look: [0, -0.1, -12], fov: 60, roll: -0.04 },
  { pos: [-5.0, 1.4, -7.0], look: [0, 0.3, -12], fov: 58, roll: 0.05 },
  { pos: [-4.2, 1.5, -13.0], look: [0, 0.5, -22], fov: 58, roll: -0.03 },
  { pos: [0.3, 1.0, -16.0], look: [0, 0.6, -24], fov: 60 },
  { pos: [0.2, 1.3, -19.0], look: [0, 0.6, -24], fov: 60, roll: 0.03 },
  { pos: [0, 0.5, -30], look: [0, 0, -36], fov: 60, roll: -0.03 },
  { pos: [-0.6, 0.6, -31.5], look: [0, 0, -36], fov: 56 },
];

const World: React.FC = () => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, 530], [0, 1], { ...clamp, easing: Easing.linear });
  const open = interpolate(f, [118, 172], [0, 1], { ...clamp, easing: smooth });
  const grow = interpolate(f, [392, 470], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const bars = interpolate(f, [300, 345], [0, 1], { ...clamp, easing: smooth });
  const siteS = 0.7 + 0.45 * grow;
  return (
    <>
      <fog attach="fog" args={["#0d0b2e", 14, 48]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} />
      <pointLight position={[-4, 2, -10]} intensity={70} color="#ff7a5c" />
      <pointLight position={[4, -2, -30]} intensity={70} color="#5ab8ff" />
      <SplineCam keys={KEYS} u={u} />
      <StarField zMin={-70} zMax={12} n={900} />

      {/* A: spinning coin */}
      <group position={[0, 0, 0]} rotation={[0.2, f / 11, 0]}><Coin t={f} s={1.7 * interpolate(f, [0, 22], [0, 1], { ...clamp, easing: smooth })} /></group>
      {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} position={[Math.sin(i * 2.1 + f / 50) * 3.2, Math.cos(i * 1.7 + f / 60) * 2.6, -3 - i * 0.9]} rotation={[0, f / 15 + i, 0]}><Coin t={f + i * 7} s={0.45} /></group>)}

      {/* B: gift */}
      <Gift t={f} open={open} s={1.15} position={[0, -0.2, -12]} />

      {/* C: price columns */}
      <Column t={f} h={3.2 * bars} color="#7b7aa8" position={[-1.5, -1.3, -24]} />
      <Column t={f} h={0.9 * bars} color="#3ddc97" position={[1.5, -1.3, -24]} />
      <group position={[1.5, -0.2 + 0.9 * bars, -24]} rotation={[0, f / 14, 0]}><Coin t={f} s={0.5 * bars} /></group>

      {/* PRO: orbiting coin ring */}
      {Array.from({ length: 7 }).map((_, i) => { const a = (i / 7) * Math.PI * 2 + f / 28; const k = interpolate(f, [215, 245], [0, 1], { ...clamp, easing: smooth }) * interpolate(f, [290, 310], [1, 0], clamp); return <group key={i} position={[Math.cos(a) * 2.3, Math.sin(a * 1.3) * 0.9, -15 + Math.sin(a) * 2.3]} rotation={[0, f / 9 + i, 0]}><Coin t={f + i * 6} s={0.55 * k} /></group>; })}

      {/* D: site + flying coins */}
      <Site t={f} grow={grow} s={siteS} position={[0, 0, -36]} />
      {Array.from({ length: 12 }).map((_, i) => {
        const t0 = 380 + i * 7, q = interpolate(f, [t0, t0 + 38], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (q <= 0 || q >= 1) return null;
        const sx = (i % 2 ? 1 : -1) * (3 + (i % 3) * 0.8), sy = 2.8 + (i % 4) * 0.6;
        return <group key={i} position={[sx * (1 - q), sy * (1 - q) + Math.sin(q * Math.PI) * 1.2, -29 - 7 * q]} rotation={[0, f / 6 + i, 0]}><Coin t={f + i * 5} s={0.55 * (1 - q * 0.7)} /></group>;
      })}
    </>
  );
};

const Count: React.FC<{ from: number; to: number; at: number; dur?: number; suffix?: string; size: number; color: string }> = ({ from, to, at, dur = 40, suffix = "", size, color }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return <div style={{ fontFamily: heading, fontWeight: 800, fontSize: size, color, lineHeight: 1, textShadow: `0 0 40px ${color}99, 0 8px 0 rgba(0,0,0,0.25)` }}>{v}{suffix}</div>;
};

const Center: React.FC<{ children: React.ReactNode; gap?: number; justify?: "center" | "flex-start" | "flex-end"; pad?: number }> = ({ children, gap = 24, justify = "center", pad = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: justify, flexDirection: "column", gap, paddingTop: justify === "flex-start" ? pad : 0, paddingBottom: justify === "flex-end" ? pad : 0 }}>{children}</AbsoluteFill>
);

export const Price: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Blobs />
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 120 }} style={{ position: "absolute", inset: 0 }}>
        <World />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(5,4,25,0.6) 100%)" }} />

      {/* hook */}
      <Sequence from={0} durationInFrames={84}><Pop dur={84} outF={14}><Center justify="flex-start" pad={300} gap={10}>
        <Mask text="A kolik" size={160} color={C.white} delay={2} />
        <Mask text="to stojí?" size={190} color={C.yellow} delay={12} />
      </Center></Pop></Sequence>

      {/* free */}
      <Sequence from={96} durationInFrames={112}><Pop dur={112} inF={14} outF={14}><Center justify="flex-start" pad={210} gap={0}>
        <Mask text="Většina webu je" size={92} color={C.white} delay={2} />
        <Mask text="ZDARMA" size={250} color={C.green} delay={10} />
      </Center></Pop></Sequence>
      <Flash at={104} color="#7dffc4" />
      {["Kurzy", "Kvízy", "Hry", "Nástroje pro učitele", "Bez reklam"].map((t, i) => (
        <Sequence key={t} from={132 + i * 8} durationInFrames={76 - i * 8}><Pop dur={76 - i * 8} inF={12} outF={10} style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 150 + (4 - i) * 112 }}>
          <Tag text={t} color={[C.yellow, C.blue, C.coral, C.violet, C.green][i]} size={54} />
        </Pop></Sequence>
      ))}

      {/* PRO price */}
      <Sequence from={216} durationInFrames={92}><Pop dur={92} inF={14} outF={14}><Center justify="flex-start" pad={250} gap={6}>
        <Mask text="Kdo chce víc:" size={84} color={C.white} delay={2} />
        <Mask text="UčímePRO" size={150} color={C.violet} delay={10} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
          <Count from={0} to={200} at={22} size={200} suffix=" Kč" color={C.yellow} />
        </div>
        <Small color={C.white} size={52}>měsíčně</Small>
        <div style={{ marginTop: 20 }}><Tag text="30 dní zdarma" color={C.green} size={56} /></div>
      </Center></Pop></Sequence>

      {/* compare */}
      <Sequence from={302} durationInFrames={84}><Pop dur={84} inF={14} outF={14}><Center justify="flex-start" pad={210} gap={0}>
        <Mask text="Mnohem" size={120} color={C.white} delay={2} />
        <Mask text="levněji než jinde" size={96} color={C.green} delay={10} />
      </Center></Pop></Sequence>
      <Sequence from={318} durationInFrames={68}><Pop dur={68} inF={12} outF={12} style={{ alignItems: "flex-end", justifyContent: "space-around", flexDirection: "row", paddingBottom: 190 }}>
        <Tag text="Jiné weby" color="#b3b2d6" size={46} />
        <Tag text="Učíme se hrou" color={C.green} size={46} />
      </Pop></Sequence>

      {/* reinvest */}
      <Sequence from={388} durationInFrames={104}><Pop dur={104} inF={14} outF={14}><Center justify="flex-start" pad={210} gap={0}>
        <Mask text="Každou korunu" size={104} color={C.yellow} delay={2} />
        <Mask text="vrátíme do webu" size={104} color={C.white} delay={10} />
      </Center></Pop></Sequence>
      <Flash at={470} color="#ffd24d" />

      {/* outro */}
      <Sequence from={490} durationInFrames={V4_TOTAL - 490}>
        <Pop dur={V4_TOTAL - 490} inF={18} outF={1}><AbsoluteFill style={{ background: "rgba(13,11,46,0.72)" }} /><Center gap={52}>
          <Img src={staticFile("logo-tmave.svg")} style={{ width: 880, filter: "drop-shadow(0 10px 40px rgba(90,184,255,0.5))" }} />
          <div style={{ textAlign: "center" }}>
            <Mask text="Objev svět," size={124} color={C.yellow} delay={14} />
            <div style={{ height: 10 }} />
            <Mask text="kde učení baví" size={124} color={C.green} delay={26} />
          </div>
          <Mask text="ucimesehrou.org" size={72} color={C.white} delay={48} glow={false} />
        </Center></Pop>
      </Sequence>
    </AbsoluteFill>
  );
};
