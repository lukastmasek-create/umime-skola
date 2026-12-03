import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

export type Key = { pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number };

/** Smooth fly-through: Catmull-Rom spline through keyframes, param eased by caller */
export const SplineCam: React.FC<{ keys: Key[]; u: number }> = ({ keys, u }) => {
  const { camera } = useThree();
  const { pc, lc } = useMemo(() => ({
    pc: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal"),
    lc: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, "centripetal"),
  }), [keys]);
  const uu = Math.min(1, Math.max(0, u));
  camera.position.copy(pc.getPoint(uu));
  camera.lookAt(lc.getPoint(uu));
  const x = uu * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(x)), fr = x - i;
  const s = fr * fr * (3 - 2 * fr);
  const fov = (keys[i].fov ?? 55) * (1 - s) + (keys[i + 1].fov ?? 55) * s;
  const roll = (keys[i].roll ?? 0) * (1 - s) + (keys[i + 1].roll ?? 0) * s;
  camera.rotateZ(roll);
  const pcam = camera as THREE.PerspectiveCamera;
  if (pcam.fov !== fov) { pcam.fov = fov; pcam.updateProjectionMatrix(); }
  return null;
};

export const StarField: React.FC<{ zMin: number; zMax: number; n?: number; spread?: number }> = ({ zMin, zMax, n = 700, spread = 26 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const a = new Float32Array(n * 3);
    const r = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < n; i++) { a[i * 3] = (r(i, 1) - 0.5) * spread; a[i * 3 + 1] = (r(i, 2) - 0.5) * spread * 1.6; a[i * 3 + 2] = zMin + r(i, 3) * (zMax - zMin); }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g;
  }, [zMin, zMax, n, spread]);
  return <points geometry={geo}><pointsMaterial size={0.09} color="#ffffff" transparent opacity={0.85} sizeAttenuation /></points>;
};
