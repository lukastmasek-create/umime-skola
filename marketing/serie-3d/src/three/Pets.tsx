import React, { useMemo } from "react";
import { spring, staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FPS } from "../theme";
import { clamp01, easeOut, rnd } from "../kit/motion";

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
    const skip = /^(Eye|Hi|Mouth|Cheek|Nose|Stripe)/.test(mesh.name);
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

export function petPose(t: number, dur: number, mood: Mood, kicks: number[]) {
  const enter = spring({ frame: t * FPS, fps: FPS, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  const exit = easeOut(clamp01((dur - t) / 0.3));
  let dy = Math.sin(t * 3.2) * 0.02;
  let sy = 1 + 0.025 * Math.sin(t * 6.4);
  let rotY = 0;
  let rotZ = 0;
  let jump = 0;
  let happy = false;
  let sadT = -1;
  for (const k of kicks) {
    const d = t - k;
    if (d < 0) continue;
    if (mood === "cheer") {
      happy = true;
      if (d < 0.6) {
        const p = d / 0.6;
        jump = Math.max(jump, 0.42 * Math.sin(Math.PI * p));
        rotY = Math.max(rotY, easeOut(p) * Math.PI * 2);
        if (p > 0.85) sy *= 1 - 0.18 * Math.sin(((p - 0.85) / 0.15) * Math.PI);
      }
    }
    if (mood === "sad") sadT = Math.max(sadT, d);
  }
  if (happy) dy += Math.abs(Math.sin(t * 5)) * 0.05;
  if (sadT >= 0) {
    const p = easeOut(sadT / 0.35);
    rotZ = -0.2 * p + Math.sin(sadT * 50) * 0.08 * Math.exp(-sadT * 6);
    sy *= 1 - 0.1 * p;
    dy -= 0.03 * p;
  }
  if (mood === "think") {
    rotZ = 0.12 * Math.sin(t * 1.4);
    rotY = 0.45 * Math.sin(t * 0.9);
  }
  const s = enter * exit;
  return { dy: dy + jump, sy, rotY, rotZ, scale: Math.max(0.0001, s) };
}

export const Pet: React.FC<{ model: ModelId; x: number; y: number; z: number; px: number; t: number; dur: number; mood: Mood; kicks: number[] }> = ({ model, x, y, z, px, t, dur, mood, kicks }) => {
  const obj = useModel(model);
  const k = px / HEIGHT[model];
  const pose = petPose(t, dur, mood, kicks);
  // blink every ~3 s
  const phase = (t + 0.7) % 3.1;
  const blink = phase < 0.13 ? 0.12 : 1;
  for (const n of ["EyeL", "EyeR"]) {
    const e = obj.getObjectByName(n);
    if (e) e.scale.y = blink;
  }
  return (
    <group position={[x, y + pose.dy * k, z]} rotation={[0, pose.rotY, pose.rotZ]} scale={[k * pose.scale, k * pose.scale * pose.sy, k * pose.scale]}>
      <primitive object={obj} />
    </group>
  );
};

// Stars thrown out of the pet when it cheers. Same bpy star model, small and spinning.
export const StarBurst: React.FC<{ x: number; y: number; z: number; at: number; t: number; px?: number }> = ({ x, y, z, at, t, px = 120 }) => {
  const obj = useModel("hvezda");
  const d = t - at;
  const N = 8;
  const clones = useMemo(() => Array.from({ length: N }, () => obj.clone(true)), [obj]);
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
