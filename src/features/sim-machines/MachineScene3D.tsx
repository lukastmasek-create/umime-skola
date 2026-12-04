"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createSceneHost, disposeTree, type SceneHost } from "../sim-shared/sceneHost";
import { reducedMotion } from "../sim-shared/webgl";
import type { MachineId } from "./assembly";
import type { GearId } from "./kinematics";
import type { MachineModel, PartHandle, PoseState } from "./models/common";
import { buildEngine } from "./models/engine";
import { buildGearbox } from "./models/gearbox";
import { buildClock } from "./models/clock";
import { buildBicycle } from "./models/bicycle";

export type SceneMode = "inspect" | "assemble" | "run" | "defect";

export type MachineSceneProps = {
  machine: MachineId;
  cylinders: number;
  installed: ReadonlySet<string>;
  mode: SceneMode;
  explode: number;
  selected: string | null;
  hint: string | null;
  carried: string | null;
  running: boolean;
  /** Rychlost řídicí veličiny (jednotek fáze za sekundu). */
  rate: number;
  /** Nastavení fáze zvenku (posuvník); nonce zajistí, že se stejná hodnota použije znovu. */
  phaseSet: { value: number; nonce: number };
  defect: string | null;
  gear: GearId;
  ring: number;
  cog: number;
  label: string;
  onPick: (id: string | null) => void;
  onInstallAttempt: (id: string) => boolean;
  onPhase: (phase: number) => void;
  onReady: () => void;
  onError: () => void;
};

function buildModel(machine: MachineId, cylinders: number): MachineModel {
  switch (machine) {
    case "engine":
      return buildEngine(cylinders);
    case "gearbox":
      return buildGearbox();
    case "clock":
      return buildClock();
    case "bicycle":
      return buildBicycle();
  }
}

export default function MachineScene3D(props: MachineSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  const apiRef = useRef<{ apply: () => void; setPhase: (v: number) => void } | null>(null);
  const lastNonce = useRef(-1);

  useEffect(() => {
    propsRef.current = props;
    apiRef.current?.apply();
    if (props.phaseSet.nonce !== lastNonce.current) {
      lastNonce.current = props.phaseSet.nonce;
      apiRef.current?.setPhase(props.phaseSet.value);
    }
  });

  const { machine, cylinders } = props;
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let model: MachineModel;
    let host: SceneHost;
    const ghostMat = new THREE.MeshStandardMaterial({ color: 0x7aa8ff, transparent: true, opacity: 0.16, depthWrite: false, metalness: 0, roughness: 1 });
    const hintMat = new THREE.MeshStandardMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.4, depthWrite: false, emissive: 0x1a8f52, metalness: 0, roughness: 1 });

    let phase = 0;
    let settle = 0;
    let dragging = false;
    let lastReport = 0;
    let reported = Number.NaN;
    const carryOffset = new THREE.Vector3();
    let currentCarried: string | null = null;
    const reduced = reducedMotion();

    try {
      model = buildModel(machine, cylinders);
      host = createSceneHost(container, {
        cameraPosition: model.view.position,
        target: model.view.target,
        minDistance: 3,
        maxDistance: 60,
        continuous: () => propsRef.current.running || dragging || settle > 0 || (propsRef.current.mode === "assemble" && !!propsRef.current.hint),
        onFrame: (dt, elapsed) => {
          const p = propsRef.current;
          if (p.running) phase += p.rate * dt;
          if (p.running || settle > 0) {
            model.pose(poseState());
            if (settle > 0) settle--;
          }
          if (p.mode === "assemble" && p.hint) hintMat.opacity = 0.28 + 0.2 * Math.sin(elapsed * 4);
          if (p.running && elapsed - lastReport > 0.15) {
            lastReport = elapsed;
            reported = phase;
            p.onPhase(phase);
          }
        },
      });
    } catch {
      propsRef.current.onError();
      return;
    }
    const h = host;
    const m = model;
    const { scene, camera, canvas, controls } = h;
    // okolí (environment v sceneHost) přidává měkké světlo, nebe/zem je proto o kus slabší
    scene.add(new THREE.HemisphereLight(0xeef3ff, 0x4a5470, 0.85));
    const key = new THREE.DirectionalLight(0xfff3e4, 2.4); // teplé klíčové shora, chladné doplňkové zezadu
    key.position.set(6, 10, 8);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9fb8ff, 0.9);
    fill.position.set(-8, 2, -6);
    scene.add(fill);
    scene.add(m.root);

    function poseState(): PoseState {
      const p = propsRef.current;
      return { phase, installed: p.installed, defect: p.defect, gear: p.gear, ring: p.ring, cog: p.cog };
    }

    const byId = new Map<string, PartHandle>(m.parts.map((x) => [x.id, x]));
    const baseEmissive = new WeakMap<THREE.Material, { c: THREE.Color; i: number }>();
    function remember(mat: THREE.Material) {
      const s = mat as THREE.MeshStandardMaterial;
      if (s.emissive && !baseEmissive.has(mat)) baseEmissive.set(mat, { c: s.emissive.clone(), i: s.emissiveIntensity });
    }

    function trayOffset(id: string) {
      const part = byId.get(id);
      return part ? part.explode.clone().multiplyScalar(1).add(new THREE.Vector3(0, 0, 0)) : new THREE.Vector3();
    }

    function apply() {
      const p = propsRef.current;
      if (p.carried !== currentCarried) {
        currentCarried = p.carried;
        carryOffset.copy(p.carried ? trayOffset(p.carried) : new THREE.Vector3());
      }
      for (const part of m.parts) {
        const isIn = p.installed.has(part.id);
        const state: "normal" | "ghost" | "hidden" = isIn ? "normal" : p.mode === "assemble" ? "ghost" : "hidden";
        part.group.visible = state !== "hidden";
        const hintThis = p.mode === "assemble" && p.hint === part.id && !isIn;
        for (const mesh of part.meshes) {
          const orig = mesh.userData.mat as THREE.Material;
          remember(orig);
          if (state === "ghost") mesh.material = hintThis ? hintMat : ghostMat;
          else {
            mesh.material = orig;
            const base = baseEmissive.get(orig);
            const s = orig as THREE.MeshStandardMaterial;
            if (s.emissive && base) {
              if (p.selected === part.id) {
                s.emissive.set(0x2a66ff);
                s.emissiveIntensity = 0.95;
              } else {
                s.emissive.copy(base.c);
                s.emissiveIntensity = base.i;
              }
            }
          }
        }
        const pos = part.home.clone().addScaledVector(part.explode, p.explode);
        if (p.carried === part.id && p.mode === "assemble") pos.copy(part.home).add(carryOffset);
        part.group.position.copy(pos);
      }
      if (m.overlay) m.overlay.visible = p.explode < 0.05 && (p.mode !== "assemble" || p.installed.size === m.parts.length);
      if (!p.running && reported !== phase) {
        reported = phase;
        p.onPhase(phase);
      }
      settle = Math.max(settle, reduced ? 2 : 40);
      m.pose(poseState());
      h.invalidate();
    }

    apiRef.current = {
      apply,
      setPhase: (v: number) => {
        phase = v;
        m.pose(poseState());
        h.invalidate();
      },
    };
    apply();
    propsRef.current.onReady();

    // ---- výběr a přenášení součástí ----
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    function setNdc(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    }
    function visibleMeshes(only?: string) {
      const out: THREE.Mesh[] = [];
      for (const part of m.parts) {
        if (!part.group.visible) continue;
        if (only && part.id !== only) continue;
        out.push(...part.meshes);
      }
      return out;
    }
    let drag: { plane: THREE.Plane; last: THREE.Vector3; startX: number; startY: number; moved: boolean; id: string } | null = null;
    let down: { x: number; y: number; id: string | null } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      setNdc(e);
      const p = propsRef.current;
      if (p.mode === "assemble" && p.carried) {
        const hit = ray.intersectObjects(visibleMeshes(p.carried), false)[0];
        if (hit) {
          const normal = camera.getWorldDirection(new THREE.Vector3()).negate();
          const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, hit.point);
          drag = { plane, last: hit.point.clone(), startX: e.clientX, startY: e.clientY, moved: false, id: p.carried };
          dragging = true;
          controls.enabled = false;
          canvas.setPointerCapture(e.pointerId);
          canvas.style.cursor = "grabbing";
          return;
        }
      }
      const hit = ray.intersectObjects(visibleMeshes(), false)[0];
      down = { x: e.clientX, y: e.clientY, id: hit ? (hit.object.userData.partId as string) : null };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) return;
      drag.moved = true;
      setNdc(e);
      const pt = new THREE.Vector3();
      if (ray.ray.intersectPlane(drag.plane, pt)) {
        carryOffset.add(pt.clone().sub(drag.last));
        drag.last.copy(pt);
        const part = byId.get(drag.id);
        if (part) part.group.position.copy(part.home).add(carryOffset);
        h.invalidate();
      }
    };
    const onUp = (e: PointerEvent) => {
      if (drag) {
        const d = drag;
        drag = null;
        dragging = false;
        controls.enabled = true;
        canvas.style.cursor = "";
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
        if (d.moved && carryOffset.length() < 1.1) {
          const ok = propsRef.current.onInstallAttempt(d.id);
          if (!ok) {
            carryOffset.copy(trayOffset(d.id));
            apply();
          }
        } else if (!d.moved) {
          propsRef.current.onPick(d.id);
        }
        h.invalidate();
        return;
      }
      if (down) {
        const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
        if (moved < 5) propsRef.current.onPick(down.id);
        down = null;
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      apiRef.current = null;
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      m.dispose?.();
      ghostMat.dispose();
      hintMat.dispose();
      // původní materiály částí, které právě drží duchové materiály, se uvolní přes userData
      for (const part of m.parts) for (const mesh of part.meshes) (mesh.userData.mat as THREE.Material | undefined)?.dispose();
      disposeTree(scene);
      h.dispose();
    };
  }, [machine, cylinders]);

  return <div ref={containerRef} className="h-full w-full" role="img" aria-label={props.label} />;
}
