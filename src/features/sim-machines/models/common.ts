import * as THREE from "three";
import type { GearId } from "../kinematics";

export type PoseState = {
  /** Řídicí veličina: motor = úhel kliky (rad), převodovka = úhel vstupního hřídele (rad), hodiny = čas (s), kolo = úhel kliky (rad). */
  phase: number;
  installed: ReadonlySet<string>;
  defect: string | null;
  gear: GearId;
  ring: number; // index převodníku
  cog: number; // index pastorku
};

export type PartHandle = {
  id: string;
  group: THREE.Group;
  home: THREE.Vector3;
  explode: THREE.Vector3;
  meshes: THREE.Mesh[];
};

export type MachineModel = {
  root: THREE.Group;
  parts: PartHandle[];
  /** Nastaví polohu pohyblivých dílů podle stavu. Nemění viditelnost ani rozložení. */
  pose: (s: PoseState) => void;
  /** Pohled kamery: [pozice], [cíl]. */
  view: { position: [number, number, number]; target: [number, number, number] };
  /** Objekty mimo součásti (např. plyn ve válci), které se při rozložení schovají. */
  overlay?: THREE.Object3D;
  /** Volitelný per-frame doplněk pro objekty bez stavu (např. země). */
  dispose?: () => void;
};

export class PartsBuilder {
  root = new THREE.Group();
  list: PartHandle[] = [];

  add(id: string, home: [number, number, number] = [0, 0, 0], explode: [number, number, number] = [0, 0, 0]): THREE.Group {
    const group = new THREE.Group();
    group.position.set(...home);
    this.root.add(group);
    this.list.push({ id, group, home: new THREE.Vector3(...home), explode: new THREE.Vector3(...explode), meshes: [] });
    return group;
  }

  /** Označí všechny sítě součástí (id pro výběr myší, původní materiál pro duchy). */
  finalize(): PartHandle[] {
    for (const p of this.list) {
      p.group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.userData.partId = p.id;
          m.userData.mat = m.material;
          p.meshes.push(m);
        }
      });
    }
    return this.list;
  }
}

export function mat(color: number | string, opts: { metal?: number; rough?: number; opacity?: number; emissive?: number | string; side?: THREE.Side } = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metal ?? 0.45,
    roughness: opts.rough ?? 0.42,
    side: opts.side ?? THREE.FrontSide,
  });
  if (opts.opacity != null && opts.opacity < 1) {
    m.transparent = true;
    m.opacity = opts.opacity;
    m.depthWrite = false;
  }
  if (opts.emissive != null) m.emissive = new THREE.Color(opts.emissive);
  return m;
}

export function mesh(geo: THREE.BufferGeometry, material: THREE.Material, pos: [number, number, number] = [0, 0, 0]): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  return m;
}

/** Válec s osou ve směru zadané osy ('x' | 'y' | 'z'). */
export function cyl(r: number, length: number, axis: "x" | "y" | "z", material: THREE.Material, pos: [number, number, number] = [0, 0, 0], r2 = r, seg = 24): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, length, seg), material);
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = Math.PI / 2;
  m.position.set(...pos);
  return m;
}

export function box(w: number, h: number, d: number, material: THREE.Material, pos: [number, number, number] = [0, 0, 0]): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), material, pos);
}

/** Ozubené kolo: osa ve směru +z, střed zubu k = 0 leží na ose +x, zuby jsou rovnoměrně rozloženy. */
export function gearGeometry(teeth: number, module: number, width: number): THREE.ExtrudeGeometry {
  const rp = (module * teeth) / 2;
  const ro = rp + module;
  const rr = rp - module * 1.25;
  const P = (Math.PI * 2) / teeth;
  const shape = new THREE.Shape();
  for (let k = 0; k < teeth; k++) {
    const c = k * P;
    const pts: [number, number][] = [
      [rr, c - 0.27 * P],
      [ro, c - 0.15 * P],
      [ro, c + 0.15 * P],
      [rr, c + 0.27 * P],
    ];
    for (const [r, a] of pts) {
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (k === 0 && r === rr && a < 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -width / 2);
  return geo;
}

/** Kolo s ozubením, nábojem a značkou, aby bylo vidět otáčení. */
export function makeGear(teeth: number, module: number, width: number, color: number | string, markColor: number | string = 0xffffff): THREE.Group {
  const g = new THREE.Group();
  const m = mat(color, { metal: 0.6, rough: 0.35 });
  g.add(new THREE.Mesh(gearGeometry(teeth, module, width), m));
  const rp = (module * teeth) / 2;
  const hub = cyl(Math.min(rp * 0.28, 0.22), width * 1.5, "z", mat(0x9aa4b2, { metal: 0.8, rough: 0.3 }));
  g.add(hub);
  const markMat = mat(markColor, { metal: 0.1, rough: 0.6, emissive: markColor });
  (markMat as THREE.MeshStandardMaterial).emissiveIntensity = 0.25;
  const mk = box(Math.max(0.05, rp * 0.16), Math.max(0.05, rp * 0.16), width * 1.15, markMat, [rp * 0.62, 0, 0]);
  g.add(mk);
  g.userData.teeth = teeth;
  g.userData.pitchR = rp;
  return g;
}

export function lineMat(color: number) {
  return new THREE.LineBasicMaterial({ color });
}

export const COLORS = {
  steel: 0xaab4c4,
  darkSteel: 0x6c7686,
  iron: 0x5d6572,
  brass: 0xd9a441,
  red: 0xd9534f,
  blue: 0x4da3ff,
  green: 0x3ddc84,
  orange: 0xff9f43,
  black: 0x20242c,
  rubber: 0x2a2d33,
  white: 0xf2f4f8,
};
