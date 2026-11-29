import * as THREE from "three";

// Pomocníci pro stavbu modelů z jednoduchých těles (žádné stahované soubory).

export type AnimState = { t: number; dt: number; playing: boolean; speed: number; reduced: boolean };

export type BuiltModel = {
  root: THREE.Group;
  /** Skupina každého dílu (id odpovídá katalogu). Díly se rozkládají posunem této skupiny. */
  parts: Map<string, THREE.Group>;
  /** Volá se každý snímek. Neanimované modely ho nemají. */
  update?: (s: AnimState) => void;
  /** Objekt, na který se přilepí štítek dílu (např. planeta); jinak střed dílu. */
  anchors?: Map<string, THREE.Object3D>;
  /** Vlastní rozložení (např. oběžné dráhy). Bez něj se posouvají skupiny dílů podle katalogu. */
  setExplode?: (v: number) => void;
};

export type MatOpts = { rough?: number; metal?: number; opacity?: number; emissive?: string | number; emissiveIntensity?: number; side?: THREE.Side };

export function mat(color: string | number, o: MatOpts = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: o.rough ?? 0.6,
    metalness: o.metal ?? 0.1,
    side: o.side ?? THREE.FrontSide,
  });
  if (o.opacity !== undefined && o.opacity < 1) {
    m.transparent = true;
    m.opacity = o.opacity;
    m.depthWrite = o.opacity > 0.6;
  }
  if (o.emissive !== undefined) {
    m.emissive = new THREE.Color(o.emissive);
    m.emissiveIntensity = o.emissiveIntensity ?? 1;
  }
  return m;
}

export class Kit {
  readonly root = new THREE.Group();
  readonly parts = new Map<string, THREE.Group>();

  part(id: string): THREE.Group {
    let g = this.parts.get(id);
    if (!g) {
      g = new THREE.Group();
      g.name = id;
      g.userData.partId = id;
      this.parts.set(id, g);
      this.root.add(g);
    }
    return g;
  }

  /** Přidá těleso do dílu. */
  add(id: string, geom: THREE.BufferGeometry, material: THREE.Material, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]): THREE.Mesh {
    const m = new THREE.Mesh(geom, material);
    m.position.set(...pos);
    m.rotation.set(...rot);
    this.part(id).add(m);
    return m;
  }

  built(update?: BuiltModel["update"], setExplode?: BuiltModel["setExplode"], anchors?: Map<string, THREE.Object3D>): BuiltModel {
    return { root: this.root, parts: this.parts, update, setExplode, anchors };
  }
}

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt: number, rb: number, h: number, seg = 24, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
export const sph = (r: number, seg = 24) => new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2));
export const torus = (R: number, r: number, seg = 32, tube = 12) => new THREE.TorusGeometry(R, r, tube, seg);

/** Válec mezi dvěma body (tyč, ojnice, drát). */
export function rodBetween(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, seg = 10): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), seg), material);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

export function tube(points: THREE.Vector3[], radius: number, material: THREE.Material, closed = false, segs = 64, radial = 10): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, closed, "catmullrom", 0.5);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, radial, closed), material);
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
