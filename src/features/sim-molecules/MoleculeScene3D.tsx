"use client";

import { canvasFontFamily } from "@/lib/canvas-font";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createSceneHost, disposeTree, type SceneHost } from "../sim-shared/sceneHost";
import { getElement } from "./elements";
import type { AtomStatus, Molecule, Vec3 } from "./chem";

export type MoleculeSceneProps = {
  molecule: Molecule;
  selected: number[];
  statuses: Record<number, AtomStatus>;
  label: string;
  resetLabel: string;
  onToggleSelect: (id: number) => void;
  onMoveAtom: (id: number, pos: Vec3) => void;
  onReady: () => void;
  onError: () => void;
};

const STATUS_COLOR: Record<AtomStatus, number> = { ok: 0x3ddc84, open: 0xffb020, odd: 0xffb020, over: 0xff4d4d };
const atomRadius = (symbol: string) => 0.22 + (getElement(symbol).radius / 100) * 0.32;

function labelTexture(symbol: string, dark: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 52px ${canvasFontFamily()}`;
  g.lineWidth = 8;
  g.strokeStyle = dark ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.65)";
  g.strokeText(symbol, 48, 52);
  g.fillStyle = dark ? "#111" : "#fff";
  g.fillText(symbol, 48, 52);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export default function MoleculeScene3D(props: MoleculeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  const apiRef = useRef<{ rebuild: () => void; reset: () => void } | null>(null);

  const { molecule, selected, statuses } = props;
  useEffect(() => {
    propsRef.current = props;
    apiRef.current?.rebuild();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [molecule, selected, statuses]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let host: SceneHost | null = null;
    try {
      host = createSceneHost(container, { cameraPosition: [0, 1.5, 8], minDistance: 2.5, maxDistance: 30 });
    } catch {
      propsRef.current.onError();
      return;
    }
    const h = host;
    const { scene, camera, canvas, controls } = h;
    // okolí (environment v sceneHost) přidává měkké světlo, nebe/zem je proto o kus slabší
    scene.add(new THREE.HemisphereLight(0xeef3ff, 0x5a6596, 0.8));
    const sun = new THREE.DirectionalLight(0xfff5e8, 2.2); // teplé klíčové, chladné doplňkové (rim)
    sun.position.set(4, 7, 6);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x9fb8ff, 0.8);
    rim.position.set(-5, -2, -4);
    scene.add(rim);

    const sphereGeo = new THREE.SphereGeometry(1, 32, 20);
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false);
    const bondMat = new THREE.MeshStandardMaterial({ color: 0xcfd6e6, roughness: 0.4, metalness: 0.1 });
    const haloGeos = sphereGeo;
    const labelCache = new Map<string, THREE.CanvasTexture>();
    let group = new THREE.Group();
    scene.add(group);
    const atomMeshes: THREE.Mesh[] = [];
    const tmpMats: THREE.Material[] = [];

    function rebuild() {
      scene.remove(group);
      tmpMats.forEach((m) => m.dispose());
      tmpMats.length = 0;
      atomMeshes.length = 0;
      group = new THREE.Group();
      scene.add(group);
      const { molecule, selected, statuses } = propsRef.current;
      const byId = new Map(molecule.atoms.map((a) => [a.id, a] as const));

      for (const a of molecule.atoms) {
        const el = getElement(a.symbol);
        const r = atomRadius(a.symbol);
        const mat = new THREE.MeshStandardMaterial({ color: el.color, roughness: 0.35, metalness: 0.05 });
        tmpMats.push(mat);
        const mesh = new THREE.Mesh(sphereGeo, mat);
        mesh.scale.setScalar(r);
        mesh.position.set(...a.pos);
        mesh.userData.atomId = a.id;
        group.add(mesh);
        atomMeshes.push(mesh);

        const status = statuses[a.id];
        if (status) {
          const haloMat = new THREE.MeshBasicMaterial({ color: STATUS_COLOR[status], transparent: true, opacity: 0.38, side: THREE.BackSide });
          tmpMats.push(haloMat);
          const halo = new THREE.Mesh(haloGeos, haloMat);
          halo.scale.setScalar(r * 1.22);
          halo.position.copy(mesh.position);
          group.add(halo);
        }
        if (selected.includes(a.id)) {
          const selMat = new THREE.MeshBasicMaterial({ color: 0x4da3ff, transparent: true, opacity: 0.55, wireframe: true });
          tmpMats.push(selMat);
          const sel = new THREE.Mesh(haloGeos, selMat);
          sel.scale.setScalar(r * 1.45);
          sel.position.copy(mesh.position);
          group.add(sel);
        }
        let tex = labelCache.get(a.symbol);
        if (!tex) {
          tex = labelTexture(a.symbol, isLight(el.color));
          labelCache.set(a.symbol, tex);
        }
        const spriteMat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
        tmpMats.push(spriteMat);
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.setScalar(Math.max(0.5, r * 1.05));
        sprite.position.copy(mesh.position);
        sprite.renderOrder = 10;
        group.add(sprite);
      }

      for (const b of molecule.bonds) {
        const A = byId.get(b.a);
        const B = byId.get(b.b);
        if (!A || !B) continue;
        const pa = new THREE.Vector3(...A.pos);
        const pb = new THREE.Vector3(...B.pos);
        const dir = pb.clone().sub(pa);
        const length = dir.length();
        if (length < 1e-6) continue;
        dir.normalize();
        let perp = new THREE.Vector3().crossVectors(dir, camera.position.clone().sub(pa).normalize());
        if (perp.lengthSq() < 1e-4) perp = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
        if (perp.lengthSq() < 1e-4) perp = new THREE.Vector3(1, 0, 0);
        perp.normalize();
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-0.1, 0.1] : [-0.17, 0, 0.17];
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        for (const off of offsets) {
          const m = new THREE.Mesh(cylGeo, bondMat);
          m.scale.set(b.order === 1 ? 0.075 : 0.05, length, b.order === 1 ? 0.075 : 0.05);
          m.quaternion.copy(q);
          m.position.copy(pa.clone().add(pb).multiplyScalar(0.5).add(perp.clone().multiplyScalar(off)));
          group.add(m);
        }
      }
      h.invalidate();
    }
    apiRef.current = {
      rebuild,
      reset: () => {
        camera.position.set(0, 1.5, 8);
        controls.target.set(0, 0, 0);
        controls.update();
        h.invalidate();
      },
    };
    rebuild();

    // --- výběr a tažení atomů ---
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let drag: { id: number; plane: THREE.Plane; offset: THREE.Vector3; startX: number; startY: number; moved: boolean; pointerId: number } | null = null;

    function setNdc(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      setNdc(e);
      const hit = ray.intersectObjects(atomMeshes, false)[0];
      if (!hit) return;
      const id = hit.object.userData.atomId as number;
      const normal = camera.getWorldDirection(new THREE.Vector3()).negate();
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, hit.object.position);
      const offset = hit.object.position.clone().sub(hit.point);
      drag = { id, plane, offset, startX: e.clientX, startY: e.clientY, moved: false, pointerId: e.pointerId };
      controls.enabled = false;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 5) return;
      drag.moved = true;
      setNdc(e);
      const p = new THREE.Vector3();
      if (ray.ray.intersectPlane(drag.plane, p)) {
        p.add(drag.offset);
        propsRef.current.onMoveAtom(drag.id, [p.x, p.y, p.z]);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      if (!drag.moved) propsRef.current.onToggleSelect(drag.id);
      if (canvas.hasPointerCapture(drag.pointerId)) canvas.releasePointerCapture(drag.pointerId);
      drag = null;
      controls.enabled = true;
      void e;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    propsRef.current.onReady();

    return () => {
      apiRef.current = null;
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      tmpMats.forEach((m) => m.dispose());
      labelCache.forEach((t) => t.dispose());
      sphereGeo.dispose();
      cylGeo.dispose();
      bondMat.dispose();
      disposeTree(scene);
      h.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" role="img" aria-label={props.label} />
      <button
        type="button"
        onClick={() => apiRef.current?.reset()}
        className="absolute right-2 top-2 rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)]/90 px-2 py-1 text-xs font-bold"
      >
        {props.resetLabel}
      </button>
    </div>
  );
}
