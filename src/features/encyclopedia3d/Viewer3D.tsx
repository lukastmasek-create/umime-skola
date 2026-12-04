"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { prefersReducedMotion } from "@/lib/motion";
import { disposeObject, easeOutBack, fadeInCanvas, roomEnvironment, tuneRenderer, viewerPixelRatio } from "@/lib/three-viewer";
import { BUILDERS } from "./builders";
import type { BuiltModel } from "./builders/common";
import type { ModelEntry } from "./types";
import { UI } from "./text";

export type ViewerProps = {
  model: ModelEntry;
  selected: string | null;
  onSelect: (partId: string | null) => void;
  explode: number;
  crossOn: boolean;
  crossPos: number;
  playing: boolean;
  speed: number;
  isolate: boolean;
  showLabels: boolean;
  resetKey: number;
  onError: (message: string) => void;
};

const HIGHLIGHT = new THREE.Color("#ffd166");

function eachMaterial(root: THREE.Object3D, fn: (m: THREE.Material, mesh: THREE.Object3D) => void) {
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!m) return;
    for (const mt of Array.isArray(m) ? m : [m]) fn(mt, o);
  });
}

export default function Viewer3D(props: ViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  const dirtyRef = useRef(true);
  const resetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    propsRef.current = props;
    dirtyRef.current = true;
  });
  useEffect(() => {
    resetRef.current?.();
  }, [props.resetKey]);

  const modelId = props.model.id;
  useEffect(() => {
    const host = hostRef.current;
    const labelsEl = labelsRef.current;
    if (!host || !labelsEl) return;
    const entry = propsRef.current.model;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      propsRef.current.onError(UI.noWebgl);
      return;
    }
    const baseRatio = viewerPixelRatio();
    let ratio = baseRatio;
    // sRGB výstup a neutrální tónování (drží barvy dílů, jen změkčí přepaly odlesků)
    tuneRenderer(renderer);
    renderer.localClippingEnabled = true;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // měkké odlesky okolí: kovové díly (motor, počítač, elektronika) bez nich působí černě a ploše
    const room = roomEnvironment(renderer);
    scene.environment = room.texture;
    scene.environmentIntensity = 0.4;
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x303848, 1.2));
    const key = new THREE.DirectionalLight(0xfff3e4, 2.4); // teplé klíčové shora, chladné doplňkové zezadu
    key.position.set(5, 9, 7);
    const fill = new THREE.DirectionalLight(0x9db8ff, 0.9);
    fill.position.set(-6, 3, -5);
    scene.add(key, fill);

    const built: BuiltModel = BUILDERS[entry.id]();
    // nosič modelu: při otevření model jemně „naskočí“ (měřítko), řez i štítky se drží modelu
    const presenter = new THREE.Group();
    presenter.add(built.root);
    scene.add(presenter);

    // Rovina řezu sdílená všemi materiály modelu.
    const cs = entry.crossSection;
    const clipVec = new THREE.Vector3(cs?.axis === "x" ? -1 : 0, cs?.axis === "y" ? -1 : 0, cs?.axis === "z" ? -1 : 0);
    const plane = new THREE.Plane(clipVec, 1e6);
    eachMaterial(built.root, (m) => {
      m.userData.side0 = m.side;
      if (cs) m.clippingPlanes = [plane];
      const c = (m as THREE.MeshStandardMaterial).color;
      if (c) m.userData.color0 = c.clone();
    });
    let clipApplied: boolean | null = null;

    // Štítky: kotva na objektu dílu a tlačítko v překryvu.
    built.root.updateMatrixWorld(true);
    const anchors = new Map<string, THREE.Object3D>();
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    for (const [id, group] of built.parts) {
      const custom = built.anchors?.get(id);
      if (custom) {
        anchors.set(id, custom);
        continue;
      }
      box.setFromObject(group);
      const a = new THREE.Object3D();
      if (!box.isEmpty()) group.worldToLocal(box.getCenter(center));
      a.position.copy(box.isEmpty() ? new THREE.Vector3() : center);
      group.add(a);
      anchors.set(id, a);
    }
    const buttons = new Map<string, HTMLButtonElement>();
    entry.parts.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "enc3d-hotspot";
      b.textContent = String(i + 1);
      b.title = entry.partTexts[i].name;
      b.tabIndex = -1;
      b.setAttribute("aria-hidden", "true");
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        propsRef.current.onSelect(propsRef.current.selected === p.id ? null : p.id);
      });
      labelsEl.appendChild(b);
      buttons.set(p.id, b);
    });

    // Ovládání kamery.
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !prefersReducedMotion();
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 80;
    controls.listenToKeyEvents(host);
    const reset = () => {
      camera.position.set(...entry.camera.position);
      controls.target.set(...entry.camera.target);
      controls.update();
      dirtyRef.current = true;
    };
    reset();
    resetRef.current = reset;
    controls.addEventListener("change", () => (dirtyRef.current = true));

    // Výběr kliknutím (ne tažením).
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt: [number, number] | null = null;
    const onDown = (e: PointerEvent) => (downAt = [e.clientX, e.clientY]);
    const onUp = (e: PointerEvent) => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const cand: { id: string; solid: boolean }[] = [];
      for (const h of ray.intersectObjects(built.root.children, true)) {
        let o: THREE.Object3D | null = h.object;
        let visible = true;
        while (o) {
          if (!o.visible) visible = false;
          if (o.userData.partId) break;
          o = o.parent;
        }
        if (!visible || !o?.userData.partId) continue;
        if (propsRef.current.crossOn && cs && plane.distanceToPoint(h.point) < 0) continue;
        const mt = (h.object as THREE.Mesh).material;
        const opacity = Array.isArray(mt) ? 1 : (mt?.opacity ?? 1);
        cand.push({ id: o.userData.partId as string, solid: opacity >= 0.3 });
      }
      // Průhledné obaly (membrána, sklo) nepřebíjejí pevné díly za nimi.
      const pick = cand.find((c) => c.solid) ?? cand[0];
      if (pick) {
        propsRef.current.onSelect(pick.id);
        return;
      }
      propsRef.current.onSelect(null);
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    // Velikost.
    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirtyRef.current = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Zastavení mimo obrazovku nebo na skryté kartě.
    let onScreen = true;
    const io = new IntersectionObserver((es) => {
      onScreen = es[es.length - 1]?.isIntersecting ?? true;
      if (onScreen) schedule();
    });
    io.observe(host);
    const onVis = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener("visibilitychange", onVis);
    let reduced = prefersReducedMotion();
    let enterT = reduced ? 1 : 0;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      reduced = prefersReducedMotion();
      controls.enableDamping = !reduced;
    };
    mq.addEventListener("change", onMq);
    const onLost = (e: Event) => {
      e.preventDefault();
      propsRef.current.onError(UI.failed);
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);

    // Stav vykreslení.
    let raf = 0;
    let last = performance.now();
    let simT = 0;
    let emaDt = 16;
    let lastRatioChange = last;
    let lastSel: string | null | undefined;
    let lastIso: boolean | undefined;
    let lastExp = -1;
    let lastCross: string | undefined;
    const v = new THREE.Vector3();

    function applySelection(p: ViewerProps) {
      if (lastSel === p.selected && lastIso === p.isolate) return;
      lastSel = p.selected;
      lastIso = p.isolate;
      for (const [id, group] of built.parts) {
        group.visible = !(p.isolate && p.selected && id !== p.selected);
        const hl = id === p.selected;
        eachMaterial(group, (m) => {
          const c = (m as THREE.MeshStandardMaterial).color;
          const c0 = m.userData.color0 as THREE.Color | undefined;
          if (c && c0) c.copy(c0).lerp(HIGHLIGHT, hl ? 0.55 : 0);
        });
        buttons.get(id)?.classList.toggle("is-selected", hl);
      }
    }
    function applyExplode(p: ViewerProps) {
      if (lastExp === p.explode) return;
      lastExp = p.explode;
      if (built.setExplode) built.setExplode(p.explode);
      else
        for (const def of entry.parts) {
          const g = built.parts.get(def.id);
          const d = def.explode;
          if (g && d) g.position.set(d[0], d[1], d[2]).multiplyScalar(p.explode * entry.explodeScale);
        }
    }
    function applyClip(p: ViewerProps) {
      if (!cs) return;
      const key2 = `${p.crossOn}:${p.crossPos}`;
      if (key2 === lastCross) return;
      lastCross = key2;
      plane.constant = p.crossOn ? p.crossPos : 1e6;
      if (clipApplied !== p.crossOn) {
        clipApplied = p.crossOn;
        eachMaterial(built.root, (m) => {
          m.side = p.crossOn ? THREE.DoubleSide : (m.userData.side0 as THREE.Side);
          m.needsUpdate = true;
        });
      }
    }
    function placeLabels(p: ViewerProps) {
      const w = host!.clientWidth;
      const h = host!.clientHeight;
      for (const [id, btn] of buttons) {
        const a = anchors.get(id);
        const group = built.parts.get(id);
        if (!a || !p.showLabels || !group?.visible) {
          btn.style.display = "none";
          continue;
        }
        a.getWorldPosition(v).project(camera);
        if (v.z > 1 || v.z < -1) {
          btn.style.display = "none";
          continue;
        }
        btn.style.display = "";
        btn.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`;
      }
    }

    function frame(now: number) {
      raf = 0;
      if (document.hidden || !onScreen) return;
      const rawDt = Math.max(0, now - last);
      last = now;
      const dt = Math.min(0.1, rawDt / 1000);
      const p = propsRef.current;
      const animating = entry.animated && p.playing;
      if (animating) simT += dt * p.speed;
      const entering = enterT < 1;
      if (entering) {
        enterT = reduced ? 1 : Math.min(1, enterT + dt / 0.6);
        presenter.scale.setScalar(0.86 + 0.14 * easeOutBack(enterT, 1.6));
        dirtyRef.current = true;
      }

      // Adaptivní rozlišení: při pomalém vykreslování se sníží, při rychlém se pomalu vrátí.
      if (animating || dirtyRef.current) {
        emaDt = emaDt * 0.9 + Math.min(rawDt, 100) * 0.1;
        if (now - lastRatioChange > 1200) {
          if (emaDt > 30 && ratio > 0.75) {
            ratio = Math.max(0.75, ratio - 0.25);
            renderer.setPixelRatio(ratio);
            dirtyRef.current = true;
            lastRatioChange = now;
          } else if (emaDt < 19 && ratio < baseRatio) {
            ratio = Math.min(baseRatio, ratio + 0.25);
            renderer.setPixelRatio(ratio);
            dirtyRef.current = true;
            lastRatioChange = now;
          }
        }
      }

      const moved = controls.update(dt);
      applySelection(p);
      applyExplode(p);
      applyClip(p);
      if (moved || animating || dirtyRef.current) {
        dirtyRef.current = false;
        built.update?.({ t: simT, dt, playing: animating, speed: p.speed, reduced });
        renderer.render(scene, camera);
        placeLabels(p);
      }
      // další snímek navazuje na tento (čas se neměří od konce vykreslení, jinak by animace zpomalovaly)
      if (!document.hidden && onScreen) raf = requestAnimationFrame(frame);
    }
    function schedule() {
      if (!raf && !document.hidden && onScreen) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }
    // shadery a textury se připraví před prvním snímkem, plátno se pak plynule objeví
    if (!reduced) presenter.scale.setScalar(0.86);
    renderer.compile(scene, camera);
    fadeInCanvas(renderer.domElement, reduced);
    schedule();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      resetRef.current = null;
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      controls.stopListenToKeyEvents();
      controls.dispose();
      disposeObject(scene, false);
      room.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      buttons.forEach((b) => b.remove());
    };
  }, [modelId]);

  return (
    <div className="enc3d-stage" role="group" aria-label={`${props.model.title}: 3D zobrazení`}>
      <div ref={hostRef} className="enc3d-canvas" tabIndex={0} aria-describedby="enc3d-help" />
      <div ref={labelsRef} className="enc3d-labels" />
    </div>
  );
}
