import React, { useMemo } from "react";
import { spring, staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FPS } from "../theme";
import { clamp01, easeOut, rnd } from "../kit/motion";
import type { Look } from "./behaviour";

export type ModelId = "voxy" | "kote" | "hvezda" | "kniha" | "trofej";
export type Mood = "idle" | "cheer" | "sad" | "think";

// Model heights in Blender units (checked against the bpy script), used to size them in pixels.
const HEIGHT: Record<ModelId, number> = { voxy: 2.04, kote: 2.2, hvezda: 1.24, kniha: 1.45, trofej: 1.28 };
const INK = new THREE.Color("#16132b");
const OUTLINE = 0.022; // in model units, pushed along the smoothed normal

const gradient = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([96, 150, 210, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

// Toon shading plus an inverted-hull ink outline, matching the flat + ink-line look of the site's art.
function prepare(src: THREE.Object3D): THREE.Object3D {
  const root = src.clone(true);
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  for (const mesh of meshes) {
    const old = mesh.material as THREE.MeshStandardMaterial;
    mesh.material = new THREE.MeshToonMaterial({ color: old.color, gradientMap: gradient, emissive: old.emissive, emissiveIntensity: old.emissiveIntensity });
    const skip = /^(Eye|Hi|Mouth|Cheek|Nose|Stripe|Lid|Happy|Brow|Tongue|WhiskerLine|Toe|Pad|Led|Bolt|Speaker|Philtrum|BellSlit|SparkleShape|Glass|PageLine|Emblem|Plate|Nameplate|Leaf|Gloss|BackStripe|Ring|AntennaRing|Wrist|Rim|Shine|CheekFluff|Fluff|EarTuft)/.test(mesh.name);
    if (skip) continue;
    const g = mesh.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
    const welded = mergeVertices(g, 1e-4);
    welded.computeVertexNormals();
    const pos = welded.attributes.position as THREE.BufferAttribute;
    const nor = welded.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * OUTLINE, pos.getY(i) + nor.getY(i) * OUTLINE, pos.getZ(i) + nor.getZ(i) * OUTLINE);
    const hull = new THREE.Mesh(welded, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
    hull.name = "ink";
    mesh.add(hull);
  }
  return root;
}

const useModel = (id: ModelId) => {
  const gltf = useLoader(GLTFLoader, staticFile(`modely/${id}.glb`));
  return useMemo(() => prepare(gltf.scene), [gltf]);
};

export type PetProps = {
  model: ModelId; x: number; y: number; z: number; px: number; side: "l" | "r";
  t: number; dur: number; mood: Mood; kicks: number[]; taps: number[]; look: Look[]; amp: number; // amp < 0 = no voice track
};

const bump = (d: number, len: number) => (d < 0 || d > len ? 0 : Math.sin(Math.PI * (d / len)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Body height (model units) offset by every event: idle bob, nod on each tap, crouch + jump on each cheer kick.
function vertical(t: number, mood: Mood, kicks: number[], taps: number[]) {
  let y = Math.sin(t * 3.2) * 0.02;
  for (const k of taps) y += 0.045 * bump(t - k, 0.28);
  if (mood === "cheer") {
    for (const k of kicks) {
      const d = t - k;
      if (d >= 0 && d < 0.62) y += 0.44 * Math.sin(Math.PI * (d / 0.62));
      else if (d >= 0.62) y += Math.abs(Math.sin(t * 5)) * 0.04 * Math.exp(-(d - 0.62) * 0.7);
    }
  }
  return y;
}

function lookAngles(t: number, look: Look[], hx: number, hy: number) {
  const pts = look.length ? look : [{ at: 0, cam: true }];
  let idx = 0;
  pts.forEach((l, i) => {
    if (t >= l.at) idx = i;
  });
  const ang = (l: Look) => {
    const dx = l.cam ? -hx : (l.x ?? 540) - 540 - hx;
    const dy = l.cam ? -hy : 1050 - (l.y ?? 1100) - hy;
    const dist = l.cam ? 1700 : 600;
    return { yaw: clampN(Math.atan2(dx, dist), -0.55, 0.55), pitch: clampN(Math.atan2(dy, dist), -0.4, 0.4) };
  };
  const cur = ang(pts[idx]);
  if (idx === 0) return cur;
  const prev = ang(pts[idx - 1]);
  const k = easeOut(clamp01((t - pts[idx].at) / 0.3));
  return { yaw: lerp(prev.yaw, cur.yaw, k), pitch: lerp(prev.pitch, cur.pitch, k) };
}

type Rig = { nodes: Record<string, THREE.Object3D>; rest: Record<string, { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; v: boolean }> };

function buildRig(obj: THREE.Object3D): Rig {
  const nodes: Rig["nodes"] = {};
  const rest: Rig["rest"] = {};
  obj.traverse((o) => {
    if (!o.name || o.name === "ink") return;
    if (/^Lid/.test(o.name)) o.scale.y = 0.0001;
    if (/^(Happy|MouthSad|MouthOpen)/.test(o.name)) o.visible = false;
    nodes[o.name] = o;
    rest[o.name] = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible };
  });
  return { nodes, rest };
}

const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
function rot(rig: Rig, name: string, x: number, y: number, z: number) {
  const o = rig.nodes[name];
  if (!o) return;
  o.quaternion.copy(rig.rest[name].q).multiply(_q.setFromEuler(_e.set(x, y, z)));
}
const move = (rig: Rig, name: string, x: number, y: number, z: number) => {
  const o = rig.nodes[name];
  if (o) o.position.copy(rig.rest[name].p).add(new THREE.Vector3(x, y, z));
};
const show = (rig: Rig, names: string[], v: boolean) => names.forEach((n) => rig.nodes[n] && (rig.nodes[n].visible = v));

// The whole character as a pure function of time, so every frame renders the same however Remotion parallelises.
export function poseRig(rig: Rig, P: PetProps) {
  const { t, dur, mood, kicks, taps, look, amp, px, model } = P;
  for (const n of Object.keys(rig.nodes)) {
    const r = rig.rest[n];
    rig.nodes[n].position.copy(r.p);
    rig.nodes[n].quaternion.copy(r.q);
    rig.nodes[n].scale.copy(r.s);
    rig.nodes[n].visible = r.v;
  }
  const kscale = px / HEIGHT[model];
  const hx = P.x;
  const hy = P.y + 0.78 * px;
  // ---- events
  let sinceCheer = Infinity;
  let sinceSad = Infinity;
  for (const k of kicks) {
    const d = t - k;
    if (d >= 0 && mood === "cheer") sinceCheer = Math.min(sinceCheer, d);
    if (d >= 0 && mood === "sad") sinceSad = Math.min(sinceSad, d);
  }
  const happy = sinceCheer < 1.7 ? 1 : 0;
  const sad = sinceSad < Infinity ? easeOut(sinceSad / 0.35) : 0;
  const thinking = mood === "think" ? 1 : 0;
  // anticipation: crouch just before a cheer kick, squash on landing
  let squash = 0;
  for (const k of kicks) {
    if (mood !== "cheer") break;
    const a = (t - (k - 0.16)) / 0.16;
    if (a >= 0 && a < 1) squash = Math.max(squash, 0.2 * Math.sin((a * Math.PI) / 2));
    const l = (t - (k + 0.55)) / 0.22;
    if (l >= 0 && l < 1) squash = Math.max(squash, 0.16 * Math.sin(l * Math.PI));
  }
  let spin = 0;
  for (const k of kicks) if (mood === "cheer" && t - k >= 0 && t - k < 0.62) spin = Math.max(spin, easeOut((t - k) / 0.62) * Math.PI * 2);

  const vy = vertical(t, mood, kicks, taps);
  const vel = (vy - vertical(t - 0.05, mood, kicks, taps)) / 0.05; // follow-through driver
  const accel = (vel - (vertical(t - 0.05, mood, kicks, taps) - vertical(t - 0.1, mood, kicks, taps)) / 0.05) / 0.05;

  // ---- body
  const face = P.side === "r" ? -0.3 : 0.3; // turn a little toward the card
  const lean = -0.2 * sad + 0.1 * thinking * Math.sin(t * 1.3) - vel * 0.03;
  rot(rig, "Body", 0.06 * sad + clampN(-vel * 0.04, -0.15, 0.15), 0, lean);
  if (rig.nodes.Body) rig.nodes.Body.scale.set(1 + squash * 0.7 + 0.01 * Math.sin(t * 6.4), 1 - squash + 0.02 * Math.sin(t * 6.4), 1 + squash * 0.7);
  // ---- head: look-at + nods
  const la = lookAngles(t, look, hx, hy);
  let nod = 0;
  for (const k of taps) nod += 0.2 * bump(t - k, 0.28);
  const talk = amp >= 0 ? clampN(amp, 0, 1) : 0;
  const yaw = la.yaw * 0.7 + (thinking ? 0.35 * Math.sin(t * 0.9) : 0);
  const pitch = -la.pitch * 0.7 + nod + 0.18 * sad - 0.1 * thinking + talk * 0.07 - vel * 0.05;
  rot(rig, "Head", pitch, yaw, 0.1 * thinking * Math.sin(t * 1.4) - 0.14 * sad + clampN(accel * 0.0006, -0.1, 0.1));
  // ---- eyes: gaze and blink
  const gx = clampN(la.yaw * 0.12, -0.045, 0.045);
  const gy = clampN(-la.pitch * 0.12, -0.04, 0.04) + 0.02 * thinking;
  for (const n of ["EyeL", "EyeR"]) move(rig, n, gx, gy, 0);
  const blinkPhase = (t + 0.7) % 3.1;
  const blink = blinkPhase < 0.14 ? Math.sin((blinkPhase / 0.14) * Math.PI) : 0;
  const lid = clampN(Math.max(blink, 0.38 * sad, 0.12 * thinking), 0, 1);
  for (const n of ["LidL", "LidR"]) if (rig.nodes[n]) rig.nodes[n].scale.y = Math.max(0.0001, lid);
  if (happy) {
    show(rig, ["EyeL", "EyeR", "LidL", "LidR"], false);
    show(rig, ["HappyL", "HappyR"], true);
  }
  // ---- brows
  const bl = 0.05 * happy + 0.06 * thinking;
  rot(rig, "BrowL", 0, 0, 0.5 * sad);
  rot(rig, "BrowR", 0, 0, -0.5 * sad - 0.18 * thinking);
  move(rig, "BrowL", 0, 0.012 * (happy ? 1 : 0) - 0.01 * sad, 0);
  move(rig, "BrowR", 0, 0.012 * (happy ? 1 : 0) + bl - 0.01 * sad, 0);
  // ---- mouth: voice first, then mood
  const speaking = talk > 0.07;
  show(rig, ["MouthSmile"], !speaking && !sad && !(happy && sinceCheer < 0.7));
  show(rig, ["MouthSad"], !speaking && sad > 0.4);
  const open = speaking ? 0.25 + 0.75 * talk : happy && sinceCheer < 0.7 ? 0.85 : 0;
  if (open > 0 && rig.nodes.MouthOpen) {
    rig.nodes.MouthOpen.visible = true;
    rig.nodes.MouthOpen.scale.y = Math.max(0.05, open) * 1.15;
    rig.nodes.MouthOpen.scale.x = 1 - 0.18 * open;
  }
  // ---- limbs and secondary motion (each part lags the body: delayed copies of the same signal)
  const wave = happy ? Math.sin(t * 14) * 0.25 : 0;
  const armUp = 0.2 + 1.9 * happy * bump(sinceCheer, 1.7) + 0.35 * bump(Math.max(0, t - (taps[0] ?? 99)), 0.4) + clampN(-vel * 0.12, -0.5, 0.6);
  rot(rig, "ArmL", 0, 0, -(armUp + wave) * (sad ? 0.1 : 1));
  rot(rig, "ArmR", 0, 0, armUp + (happy ? Math.sin(t * 14 + 1.5) * 0.25 : 0));
  if (thinking) rot(rig, "ArmR", 0, 0, 1.5 + 0.1 * Math.sin(t * 2));
  const earBase = 0.12 + 0.25 * happy - 0.45 * sad + clampN(-vel * 0.09, -0.4, 0.4);
  rot(rig, "EarL", 0, 0, earBase + 0.05 * Math.sin(t * 2.3));
  rot(rig, "EarR", 0, 0, -earBase - 0.05 * Math.sin(t * 2.3 + 1));
  // ear twitch every few seconds
  const tw = bump((t + 1.3) % 4.2, 0.18);
  rot(rig, "EarL", 0, 0, earBase + 0.05 * Math.sin(t * 2.3) + 0.25 * tw);
  const tailAmp = 0.1 + 0.28 * happy - 0.07 * sad;
  for (let i = 0; i < 8; i++) {
    const lag = i * 0.06;
    const w = Math.sin(t * (happy ? 9 : 2.4) - i * 0.7) * tailAmp * (happy ? 1.4 : 1) - (vertical(t - lag, mood, kicks, taps) - vertical(t - lag - 0.05, mood, kicks, taps)) * 1.2 - 0.25 * sad;
    rot(rig, `Tail${i}`, 0, 0, w);
  }
  rot(rig, "Antenna", clampN(-vel * 0.1, -0.5, 0.5) * 0.5, 0, Math.sin(t * 2.1) * 0.12 + clampN(-vel * 0.14, -0.6, 0.6) - 0.7 * sad);
  rot(rig, "Bell", 0, 0, Math.sin(t * 5.5) * clampN(Math.abs(vel) * 0.7, 0, 0.7));
  rot(rig, "WhiskerL", 0, 0, 0.1 * Math.sin(t * 3 + 1) + 0.25 * tw);
  rot(rig, "WhiskerR", 0, 0, -0.1 * Math.sin(t * 3));
  rot(rig, "Ribbon", 0, 0, Math.sin(t * 2.2) * 0.1 + clampN(vel * 0.12, -0.5, 0.5));
  const hw = happy ? Math.sin(t * 12) * 0.25 : 0;
  rot(rig, "HandleL", 0, 0, 0.1 + hw);
  rot(rig, "HandleR", 0, 0, -0.1 - hw);
  // sparkles circle the character, bigger when it is happy
  for (const [n, ph] of [["SparkleA", 0], ["SparkleB", 2.4]] as const) {
    const o = rig.nodes[n];
    if (!o) continue;
    const a = t * 1.6 + ph;
    const sc = (0.45 + 0.55 * happy) * (0.7 + 0.3 * Math.sin(t * 5 + ph));
    o.position.copy(rig.rest[n].p).add(new THREE.Vector3(Math.cos(a) * 0.08, Math.sin(a * 1.3) * 0.1, 0));
    o.scale.setScalar(sc);
    o.rotation.y = a * 2;
  }
  return { face, spin, vy, squash };
}

export const Pet: React.FC<PetProps> = (P) => {
  const obj = useModel(P.model);
  const rig = useMemo(() => buildRig(obj), [obj]);
  const st = poseRig(rig, P);
  const k = P.px / HEIGHT[P.model];
  const enter = spring({ frame: P.t * FPS, fps: FPS, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  const exit = easeOut(clamp01((P.dur - P.t) / 0.3));
  const sc = Math.max(0.0001, enter * exit) * k;
  return (
    <group position={[P.x, P.y + st.vy * k, P.z]} rotation={[0, st.face + st.spin, 0]} scale={[sc, sc, sc]}>
      <primitive object={obj} />
    </group>
  );
};

// Stars thrown out of the pet when it cheers. Same bpy star model, small and spinning.
export const StarBurst: React.FC<{ x: number; y: number; z: number; at: number; t: number; px?: number }> = ({ x, y, z, at, t, px = 120 }) => {
  const obj = useModel("hvezda");
  const d = t - at;
  const N = 8;
  const clones = useMemo(() => Array.from({ length: N }, () => { const c = obj.clone(true); buildRig(c); return c; }), [obj]);
  if (d < 0 || d > 1.0) return null;
  const p = d / 1.0;
  const e = easeOut(p);
  const k = px / HEIGHT.hvezda;
  return (
    <>
      {clones.map((c, i) => {
        const a = -Math.PI / 2 + ((i + 0.5) / N - 0.5) * Math.PI * 1.5 + (rnd(i) - 0.5) * 0.3;
        const dist = 260 * e * (0.6 + rnd(i + 3) * 0.7);
        return (
          <group key={i} position={[x + Math.cos(a) * dist * 0.9, y - Math.sin(a) * dist + 180 * e - p * p * 160, z + 60]} rotation={[0.2, p * (4 + rnd(i) * 5), p * 3]} scale={k * (1 - p * p) * (0.55 + rnd(i + 5) * 0.55)}>
            <primitive object={c} />
          </group>
        );
      })}
    </>
  );
};
