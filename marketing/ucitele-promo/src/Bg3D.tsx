import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { TOTAL } from "./Promo";

const COLORS = ["#3248f0", "#ff5a3c", "#ffc933", "#17a864", "#c4b5fd", "#5ab8ff"];
const N = 18;

// deterministic pseudo-random
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const scatter = (i: number): [number, number, number] => [(rnd(i, 1) - 0.5) * 9, (rnd(i, 2) - 0.5) * 14, -5 - rnd(i, 3) * 7];
const ring = (i: number): [number, number, number] => { const a = (i / N) * Math.PI * 2; return [Math.cos(a) * 3.6, Math.sin(a) * 4.4 + 0.5, -6]; };
const spiral = (i: number): [number, number, number] => { const a = i * 0.7; return [Math.cos(a) * 3.2, (i - N / 2) * 0.75, -6 + Math.sin(a) * 1.5]; };
const wall = (i: number): [number, number, number] => [((i % 3) - 1) * 3.2, (Math.floor(i / 3) - 2.5) * 2.4, -8];

// formation timeline (frames) -> list of formation fns
const KEYS: { f: number; fn: (i: number) => [number, number, number] }[] = [
  { f: 0, fn: scatter }, { f: 130, fn: ring }, { f: 300, fn: wall }, { f: 660, fn: spiral },
  { f: 1000, fn: ring }, { f: 1230, fn: scatter }, { f: 1320, fn: ring },
];

const pos = (i: number, frame: number): [number, number, number] => {
  let k = 0;
  for (let j = 0; j < KEYS.length; j++) if (frame >= KEYS[j].f) k = j;
  const a = KEYS[k], b = KEYS[Math.min(k + 1, KEYS.length - 1)];
  const t = a === b ? 0 : interpolate(frame, [a.f, a.f + 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  // blend previous formation -> current: we hold `a` and morph from previous one
  const prev = KEYS[Math.max(k - 1, 0)];
  const pp = prev.fn(i), aa = a.fn(i);
  const m = interpolate(frame, [a.f, a.f + 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  void b; void t;
  return [pp[0] + (aa[0] - pp[0]) * m, pp[1] + (aa[1] - pp[1]) * m, pp[2] + (aa[2] - pp[2]) * m];
};

const Cubes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: N }).map((_, i) => {
        const [x, y, z] = pos(i, frame);
        const s = 0.55 + rnd(i, 4) * 0.7;
        return (
          <group key={i} position={[x, y + Math.sin(frame / 30 + i) * 0.25, z]} rotation={[frame / 60 + i, frame / 45 + i * 0.5, frame / 80]}>
            <RoundedBox args={[s, s, s]} radius={s * 0.28} smoothness={4}>
              <meshStandardMaterial color={COLORS[i % COLORS.length]} roughness={0.35} metalness={0.15} emissive={COLORS[i % COLORS.length]} emissiveIntensity={0.18} />
            </RoundedBox>
          </group>
        );
      })}
    </>
  );
};

const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(400 * 3);
    for (let i = 0; i < 400; i++) { arr[i * 3] = (rnd(i, 7) - 0.5) * 24; arr[i * 3 + 1] = (rnd(i, 8) - 0.5) * 40; arr[i * 3 + 2] = -rnd(i, 9) * 20; }
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return <points geometry={geo} rotation={[0, 0, frame / 900]}><pointsMaterial size={0.06} color="#ffffff" transparent opacity={0.8} /></points>;
};

export const Bg3D: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const camZ = interpolate(frame, [0, TOTAL], [8, 5.5]);
  const camX = Math.sin(frame / 120) * 0.8;
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [camX, 0, camZ], fov: 55 }} style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <pointLight position={[-4, -3, 2]} intensity={40} color="#ff7a5c" />
      <pointLight position={[4, 3, 0]} intensity={30} color="#5ab8ff" />
      <Stars />
      <Cubes />
    </ThreeCanvas>
  );
};
