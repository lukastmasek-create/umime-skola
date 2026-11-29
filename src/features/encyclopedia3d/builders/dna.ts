import * as THREE from "three";
import { Kit, cyl, mat, sph, type BuiltModel } from "./common";

// Dvoušroubovice DNA: 10,5 páru bází na závit; skutečná rozteč 3,4 nm, průměr 2 nm (zde zvětšeno a zjednodušeno).
export const DNA = { pairs: 31, perTurn: 10.5, radius: 1, rise: 0.34 };

export function dnaPairKind(i: number): "AT" | "TA" | "GC" | "CG" {
  // Pevná, ale „náhodná“ posloupnost bází (opakovatelná).
  const kinds = ["AT", "GC", "CG", "TA", "GC", "AT", "AT", "CG", "TA", "GC"] as const;
  return kinds[(i * 7 + (i >> 2)) % kinds.length];
}

export function buildDna(): BuiltModel {
  const k = new Kit();
  const { pairs, perTurn, radius, rise } = DNA;
  const total = pairs * rise;
  const helix = (phase: number) =>
    Array.from({ length: pairs * 2 + 1 }, (_, j) => {
      const i = j / 2;
      const a = (i / perTurn) * Math.PI * 2 + phase;
      return new THREE.Vector3(Math.cos(a) * radius, i * rise - total / 2, Math.sin(a) * radius);
    });

  k.add("retezec1", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(0)), 200, 0.09, 8), mat("#4aa3ff", { rough: 0.35 }));
  k.add("retezec2", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(Math.PI * 0.82)), 200, 0.09, 8), mat("#ff6b8b", { rough: 0.35 }));

  const colors: Record<string, string> = { A: "#ffd54a", T: "#5dd6a2", G: "#b57bff", C: "#ff9a4d" };
  const half = (a: THREE.Vector3, b: THREE.Vector3, letter: string, id: string) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const m = new THREE.Mesh(cyl(0.055, 0.055, dir.length(), 8), mat(colors[letter], { rough: 0.4 }));
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    k.part(id).add(m);
    const ball = new THREE.Mesh(sph(0.12, 12), mat(colors[letter], { rough: 0.4 }));
    ball.position.copy(b);
    k.part(id).add(ball);
  };
  for (let i = 0; i < pairs; i++) {
    const a1 = (i / perTurn) * Math.PI * 2;
    const a2 = a1 + Math.PI * 0.82;
    const y = i * rise - total / 2;
    const p1 = new THREE.Vector3(Math.cos(a1) * radius, y, Math.sin(a1) * radius);
    const p2 = new THREE.Vector3(Math.cos(a2) * radius, y, Math.sin(a2) * radius);
    const mid = p1.clone().lerp(p2, 0.5);
    const kind = dnaPairKind(i);
    const id = kind === "AT" || kind === "TA" ? "pary-at" : "pary-gc";
    half(p1, mid, kind[0], id);
    half(p2, mid, kind[1], id);
  }

  // Výchozí poloha: osa svisle, mírný náklon.
  k.root.rotation.z = 0.25;
  return k.built(({ dt, playing, speed, reduced }) => {
    if (!playing || reduced) return;
    k.root.rotation.y += dt * 0.4 * speed;
  });
}
