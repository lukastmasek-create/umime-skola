import React, { useMemo, useState } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { delayRender, continueRender } from "remotion";

const FONT = "800 90px 'Baloo 2', 'DejaVu Sans', Arial, sans-serif";
export const useFontReady = () => {
  const [h] = useState(() => delayRender("tex-font"));
  const [ok, setOk] = useState(false);
  React.useEffect(() => { document.fonts.load(FONT).catch(() => undefined).finally(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};

export const labelTex = (text: string, bg: string | null, fg: string, w = 512, h = 512, size = 220) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = fg; g.font = `800 ${size}px 'Baloo 2', 'DejaVu Sans', Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, w / 2, h / 2 + size * 0.06, w * 0.92);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t;
};

const M: React.FC<{ color: string; r?: number; m?: number; e?: number; o?: number }> = ({ color, r = 0.35, m = 0.1, e = 0.12, o = 1 }) => (
  <meshStandardMaterial color={color} roughness={r} metalness={m} emissive={color} emissiveIntensity={e} transparent={o < 1} opacity={o} />
);

type P = { t: number; s?: number; position?: [number, number, number]; rotation?: [number, number, number] };
const G: React.FC<P & { children: React.ReactNode }> = ({ t, s = 1, position = [0, 0, 0], rotation = [0, 0, 0], children }) => (
  <group position={[position[0], position[1] + Math.sin(t / 22) * 0.12, position[2]]} rotation={rotation} scale={s}>{children}</group>
);

/* ---------- Matematika: four colored blocks with symbols ---------- */
export const MathBlocks: React.FC<P> = (p) => {
  const ok = useFontReady();
  const items: [string, string, [number, number]][] = [["+", "#ff5a3c", [-0.62, 0.62]], ["−", "#3a8dff", [0.62, 0.62]], ["×", "#17a864", [-0.62, -0.62]], ["÷", "#ffc933", [0.62, -0.62]]];
  const tex = useMemo(() => items.map(([s]) => labelTex(s, null, "#fff", 256, 256, 230)), [ok]); // eslint-disable-line
  return (
    <G {...p}><group rotation={[0.25, p.t / 38, 0]}>
      {items.map(([, col, [x, y]], i) => (
        <group key={i} position={[x, y + Math.sin(p.t / 18 + i * 1.6) * 0.1, 0]}>
          <RoundedBox args={[1.1, 1.1, 1.1]} radius={0.22} smoothness={4}><M color={col} /></RoundedBox>
          <mesh position={[0, 0, 0.56]}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial map={tex[i]} transparent /></mesh>
          <mesh position={[0, 0, -0.56]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial map={tex[i]} transparent /></mesh>
        </group>
      ))}
    </group></G>
  );
};

/* ---------- Čeština: notebook + pencil ---------- */
export const BookPencil: React.FC<P> = (p) => {
  const ok = useFontReady();
  const aa = useMemo(() => labelTex("Aa", null, "#ff5a3c", 512, 256, 190), [ok]); // eslint-disable-line
  return (
    <G {...p}><group rotation={[0.55, p.t / 45 - 0.4, 0]}>
      <RoundedBox args={[2.1, 0.18, 1.5]} radius={0.06}><M color="#e8404a" /></RoundedBox>
      <RoundedBox args={[1.95, 0.3, 1.4]} radius={0.04} position={[0.02, 0.22, 0]}><M color="#fffaf0" r={0.8} e={0.05} /></RoundedBox>
      <RoundedBox args={[2.1, 0.12, 1.5]} radius={0.06} position={[0, 0.42, 0]}><M color="#ff6b57" /></RoundedBox>
      <mesh position={[0, 0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.7]} /><meshBasicMaterial map={aa} transparent /></mesh>
      <group position={[0.5, 0.95, 0.2]} rotation={[0, 0, -1.1]}>
        <mesh><cylinderGeometry args={[0.1, 0.1, 2, 6]} /><M color="#ffc933" /></mesh>
        <mesh position={[0, -1.15, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.3, 6]} /><M color="#f1c9a0" /></mesh>
        <mesh position={[0, -1.3, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.03, 0.08, 6]} /><M color="#333" /></mesh>
        <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.105, 0.105, 0.18, 12]} /><M color="#ff8fb0" /></mesh>
      </group>
    </group></G>
  );
};

/* ---------- Fyzika: atom ---------- */
export const Atom: React.FC<P> = (p) => {
  const rings: [number, number, number][] = [[0, 0, 0], [Math.PI / 3, 0.4, 0], [-Math.PI / 3, -0.4, 0]];
  return (
    <G {...p}><group rotation={[0.3, p.t / 60, 0]}>
      {[[0.16, 0.1, 0.05], [-0.14, 0.12, -0.08], [0, -0.17, 0.1]].map((q, i) => (
        <mesh key={i} position={q as [number, number, number]}><sphereGeometry args={[0.24, 24, 24]} /><M color={i === 1 ? "#4aa3ff" : "#ff5a3c"} r={0.25} e={0.25} /></mesh>
      ))}
      {rings.map((rot, i) => (
        <group key={i} rotation={rot}>
          <mesh><torusGeometry args={[1.35, 0.03, 12, 90]} /><M color="#d6e4ff" m={0.8} r={0.2} e={0.15} /></mesh>
          <mesh position={[Math.cos(p.t / 14 + i * 2.1) * 1.35, Math.sin(p.t / 14 + i * 2.1) * 1.35, 0]}><sphereGeometry args={[0.13, 16, 16]} /><M color="#ffd24d" e={0.8} /></mesh>
        </group>
      ))}
    </group></G>
  );
};

/* ---------- Chemie: flask with bubbles ---------- */
export const Flask: React.FC<P> = (p) => (
  <G {...p}><group rotation={[0.1, p.t / 70, 0.12]}>
    <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.26, 0.26, 0.9, 24, 1, true]} /><meshStandardMaterial color="#cfe9ff" transparent opacity={0.35} side={THREE.DoubleSide} roughness={0.1} /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.26, 1.0, 1.2, 32, 1, true]} /><meshStandardMaterial color="#cfe9ff" transparent opacity={0.35} side={THREE.DoubleSide} roughness={0.1} /></mesh>
    <mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.52, 0.94, 0.8, 32]} /><M color="#3ddc97" e={0.55} o={0.9} /></mesh>
    <mesh position={[0, 1.36, 0]}><torusGeometry args={[0.27, 0.05, 12, 24]} /><M color="#cfe9ff" /></mesh>
    {[0, 1, 2, 3, 4].map((k) => {
      const u = ((p.t / 50 + k * 0.21) % 1);
      return <mesh key={k} position={[Math.sin(k * 2.3) * 0.35, -0.2 + u * 1.9, Math.cos(k * 1.7) * 0.2]} scale={0.6 + (1 - u) * 0.5}><sphereGeometry args={[0.1, 12, 12]} /><M color="#b6ffe0" e={0.7} o={0.85 * (1 - u * 0.6)} /></mesh>;
    })}
  </group></G>
);

/* ---------- Zeměpis: globe ---------- */
export const Globe: React.FC<P> = (p) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
    g.fillStyle = "#2f7de1"; g.fillRect(0, 0, 1024, 512);
    const rnd = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
    for (let i = 0; i < 26; i++) {
      const x = rnd(i) * 1024, y = 90 + rnd(i + 50) * 330, rx = 40 + rnd(i + 99) * 90, ry = 25 + rnd(i + 7) * 55;
      g.fillStyle = i % 3 ? "#4fc36a" : "#8bd35b"; g.beginPath(); g.ellipse(x, y, rx, ry, rnd(i + 3) * 3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(x - 1024, y, rx, ry, rnd(i + 3) * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <G {...p}><group rotation={[0.2, 0, -0.15]}>
      <mesh rotation={[0, p.t / 34, 0]}><sphereGeometry args={[1.15, 48, 48]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>
      <mesh rotation={[Math.PI / 2 + 0.2, 0, 0]}><torusGeometry args={[1.4, 0.05, 12, 80, Math.PI * 1.4]} /><M color="#ffc933" m={0.7} r={0.25} /></mesh>
      <mesh position={[0, -1.55, 0]}><cylinderGeometry args={[0.55, 0.7, 0.14, 24]} /><M color="#ffc933" m={0.6} r={0.3} /></mesh>
    </group></G>
  );
};

/* ---------- Dějepis: hourglass ---------- */
export const Hourglass: React.FC<P> = (p) => {
  const k = (p.t / 160) % 1;
  return (
    <G {...p}><group rotation={[0.1, p.t / 55, 0]}>
      <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.8, 0.8, 0.14, 28]} /><M color="#b9783a" r={0.5} /></mesh>
      <mesh position={[0, -1.15, 0]}><cylinderGeometry args={[0.8, 0.8, 0.14, 28]} /><M color="#b9783a" r={0.5} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.094) * 0.68, 0, Math.sin(i * 2.094) * 0.68]}><cylinderGeometry args={[0.05, 0.05, 2.3, 8]} /><M color="#b9783a" r={0.5} /></mesh>)}
      <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.65, 0.05, 1.1, 28, 1, true]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.28} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.05, 0.65, 1.1, 28, 1, true]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.28} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.2 + 0.28 * (1 - k) , 0]} scale={[0.85, Math.max(0.05, 1 - k), 0.85]}><cylinderGeometry args={[0.5, 0.05, 0.7, 24]} /><M color="#ffc933" e={0.4} /></mesh>
      <mesh position={[0, -0.95 + 0.4 * k, 0]} scale={[1, Math.max(0.05, k + 0.15), 1]}><coneGeometry args={[0.6, 0.8, 24]} /><M color="#ffc933" e={0.4} /></mesh>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.02, 0.02, 0.9, 6]} /><M color="#ffd24d" e={0.8} /></mesh>
    </group></G>
  );
};

/* ---------- Přírodopis: flower ---------- */
export const Flower: React.FC<P> = (p) => (
  <G {...p}><group rotation={[0.35, p.t / 50, 0]}>
    <mesh position={[0, -0.9, 0]}><cylinderGeometry args={[0.07, 0.09, 1.9, 10]} /><M color="#17a864" /></mesh>
    <mesh position={[0.35, -0.9, 0]} rotation={[0, 0, -0.9]} scale={[1, 0.28, 0.6]}><sphereGeometry args={[0.55, 20, 20]} /><M color="#2fd07a" /></mesh>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2 + p.t / 90;
      return <mesh key={i} position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0]} rotation={[0, 0, a]} scale={[1, 0.55, 0.35]}><sphereGeometry args={[0.46, 20, 20]} /><M color={i % 2 ? "#ff6b9d" : "#ff8fb8"} e={0.2} /></mesh>;
    })}
    <mesh position={[0, 0, 0.12]}><sphereGeometry args={[0.36, 24, 24]} /><M color="#ffc933" e={0.35} /></mesh>
  </group></G>
);

/* ---------- Hudebka: eighth notes ---------- */
export const Notes: React.FC<P> = (p) => (
  <G {...p}><group rotation={[0.1, Math.sin(p.t / 40) * 0.5, 0]}>
    {[-0.55, 0.65].map((x, i) => (
      <group key={i} position={[x, i ? 0.2 : -0.1, 0]}>
        <mesh rotation={[0, 0, 0.4]} scale={[1.25, 0.9, 0.7]}><sphereGeometry args={[0.38, 24, 24]} /><M color="#7b5cff" e={0.25} /></mesh>
        <mesh position={[0.42, 0.95, 0]}><cylinderGeometry args={[0.065, 0.065, 1.9, 10]} /><M color="#7b5cff" e={0.25} /></mesh>
      </group>
    ))}
    <mesh position={[0.02 + 0.5, 1.72, 0]} rotation={[0, 0, 0.1]}><boxGeometry args={[1.25, 0.3, 0.14]} /><M color="#7b5cff" e={0.25} /></mesh>
    {[0, 1, 2].map((k) => <mesh key={k} position={[-1.2 + k * 1.2, 1.8 + Math.sin(p.t / 12 + k) * 0.25, -0.3]}><sphereGeometry args={[0.07, 10, 10]} /><M color="#ffd24d" e={0.9} /></mesh>)}
  </group></G>
);

/* ---------- Jazyky: speech bubble with greeting ---------- */
export const Bubble: React.FC<P & { text: string; color: string }> = ({ text, color, ...p }) => {
  const ok = useFontReady();
  const tex = useMemo(() => labelTex(text, null, "#ffffff", 1024, 400, text.length > 6 ? 190 : 240), [ok, text]); // eslint-disable-line
  return (
    <G {...p}>
      <RoundedBox args={[3.2, 1.7, 0.45]} radius={0.55} smoothness={5}><M color={color} r={0.3} e={0.2} /></RoundedBox>
      <mesh position={[-0.7, -1.15, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.38, 0.6, 3]} /><M color={color} r={0.3} e={0.2} /></mesh>
      <mesh position={[0, 0.02, 0.24]}><planeGeometry args={[3, 1.17]} /><meshBasicMaterial map={tex} transparent /></mesh>
    </G>
  );
};

/* ---------- Money ---------- */
export const Coin: React.FC<P> = (p) => {
  const ok = useFontReady();
  const tex = useMemo(() => labelTex("Kč", "#ffc933", "#a8710a", 512, 512, 250), [ok]); // eslint-disable-line
  return (
    <G {...p}><group rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[0.9, 0.9, 0.16, 48]} /><M color="#ffc933" m={0.85} r={0.25} e={0.2} /></mesh>
      <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.76, 40]} /><meshStandardMaterial map={tex} metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, -0.085, 0]} rotation={[Math.PI / 2, 0, Math.PI]}><circleGeometry args={[0.76, 40]} /><meshStandardMaterial map={tex} metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.78, 0.86, 40]} /><M color="#ffe28a" m={0.8} /></mesh>
    </group></G>
  );
};

export const Gift: React.FC<P & { open: number }> = ({ open, ...p }) => (
  <G {...p}><group rotation={[0.25, p.t / 50, 0]}>
    <RoundedBox args={[1.8, 1.4, 1.8]} radius={0.1} position={[0, -0.35, 0]}><M color="#ff5a3c" /></RoundedBox>
    <mesh position={[0, -0.35, 0]}><boxGeometry args={[0.36, 1.42, 1.84]} /><M color="#ffd24d" e={0.3} /></mesh>
    <group position={[0, 0.6 + open * 2.4, 0]} rotation={[0, 0, open * 0.9]}>
      <RoundedBox args={[2, 0.5, 2]} radius={0.1}><M color="#ff7a5c" /></RoundedBox>
      <mesh><boxGeometry args={[0.36, 0.52, 2.04]} /><M color="#ffd24d" e={0.3} /></mesh>
      <mesh position={[-0.3, 0.45, 0]} rotation={[Math.PI / 2, 0.4, 0.5]}><torusGeometry args={[0.28, 0.08, 12, 28]} /><M color="#ffd24d" e={0.3} /></mesh>
      <mesh position={[0.3, 0.45, 0]} rotation={[Math.PI / 2, -0.4, -0.5]}><torusGeometry args={[0.28, 0.08, 12, 28]} /><M color="#ffd24d" e={0.3} /></mesh>
    </group>
    {open > 0.05 && Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2, r = open * (1.2 + (i % 3) * 0.5), y = open * (1.5 + (i % 4) * 0.5) - Math.pow(open, 3) * 0.6;
      return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]}><sphereGeometry args={[0.1, 10, 10]} /><M color={["#ffd24d", "#5ab8ff", "#ff6b9d", "#3ddc97"][i % 4]} e={0.9} /></mesh>;
    })}
  </group></G>
);

/* browser window made of blocks; `grow` 0..1 reveals content */
export const Site: React.FC<P & { grow: number }> = ({ grow, ...p }) => (
  <G {...p}><group rotation={[0.08, Math.sin(p.t / 50) * 0.35, 0]}>
    <RoundedBox args={[3.6, 2.5, 0.2]} radius={0.15}><M color="#2b2a78" e={0.15} /></RoundedBox>
    <mesh position={[0, 1.0, 0.12]}><boxGeometry args={[3.4, 0.3, 0.06]} /><M color="#4a48c9" /></mesh>
    {["#ff5a3c", "#ffc933", "#17a864"].map((c, i) => <mesh key={i} position={[-1.45 + i * 0.22, 1.0, 0.17]}><sphereGeometry args={[0.07, 10, 10]} /><M color={c} e={0.5} /></mesh>)}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const g = Math.min(1, Math.max(0, grow * 6.5 - i));
      const col = ["#ffd24d", "#5ab8ff", "#3ddc97", "#ff6b9d", "#c4b5fd", "#ff8a6b"][i];
      return <mesh key={i} position={[-1.05 + (i % 3) * 1.05, 0.35 - Math.floor(i / 3) * 1.05, 0.14 + g * 0.1]} scale={[g, g, g]}><boxGeometry args={[0.9, 0.9, 0.16]} /><M color={col} e={0.25} /></mesh>;
    })}
  </group></G>
);

export const Column: React.FC<P & { h: number; color: string }> = ({ h, color, ...p }) => (
  <G {...p}><RoundedBox args={[1.3, Math.max(0.05, h), 1.3]} radius={0.16} position={[0, h / 2, 0]}><M color={color} e={0.2} /></RoundedBox></G>
);
