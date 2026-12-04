import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { reducedMotion } from "./webgl";
import { fadeInCanvas, roomEnvironment } from "@/lib/three-viewer";

// Společný „hostitel“ scény: renderer, kamera, ovládání myší/dotykem/klávesnicí, smyčka vykreslování,
// která se zastaví mimo obrazovku i při skryté záložce, adaptivní rozlišení a úklid všech GPU zdrojů.

export type SceneHost = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  canvas: HTMLCanvasElement;
  /** Vyžádá jedno překreslení (když se smyčka právě nevykresluje samovolně). */
  invalidate: () => void;
  /** Aktuální poměr pixelů (adaptivní). */
  pixelRatio: () => number;
  dispose: () => void;
};

export type SceneHostOptions = {
  /** Volá se každý snímek před vykreslením; dt v sekundách (max 0,1). */
  onFrame?: (dt: number, elapsed: number) => void;
  /** true, pokud scéna sama animuje (pak se vykresluje stále); jinak jen při změně. */
  continuous?: () => boolean;
  cameraPosition?: [number, number, number];
  target?: [number, number, number];
  background?: number | null;
  minDistance?: number;
  maxDistance?: number;
};

export function createSceneHost(container: HTMLElement, opts: SceneHostOptions = {}): SceneHost {
  const reduced = reducedMotion();
  const maxDpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
  let dpr = Math.min(maxDpr, 1.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: opts.background == null, powerPreference: "default" });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // neutrální tónování drží barvy prvků a dílů, jen změkčí přepálené odlesky
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.touchAction = "none";
  canvas.tabIndex = 0;
  container.appendChild(canvas);
  fadeInCanvas(canvas, reduced);

  const scene = new THREE.Scene();
  if (opts.background != null) scene.background = new THREE.Color(opts.background);
  // měkké odlesky okolí: kovové díly a lesklé atomy bez nich působí ploše a tmavě
  const room = roomEnvironment(renderer);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(...(opts.cameraPosition ?? [6, 4, 9]));

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...(opts.target ?? [0, 0, 0]));
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.08;
  controls.minDistance = opts.minDistance ?? 2;
  controls.maxDistance = opts.maxDistance ?? 40;
  controls.listenToKeyEvents(canvas);
  controls.update();

  let disposed = false;
  let raf = 0;
  let needsRender = true;
  let visible = true;
  let intersecting = true;
  let last = performance.now();
  let elapsed = 0;
  let inLoop = false;
  const frameTimes: number[] = [];

  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    needsRender = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver((entries) => {
    intersecting = entries.some((e) => e.isIntersecting);
    if (intersecting) schedule();
  });
  io.observe(container);

  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) schedule();
  };
  document.addEventListener("visibilitychange", onVisibility);
  const onChange = () => {
    needsRender = true;
    // uvnitř smyčky (změna z controls.update) si další snímek naplánuje smyčka sama a čas běží dál
    if (!inLoop) schedule();
  };
  controls.addEventListener("change", onChange);

  // Při ztrátě kontextu GPU se nic nerozbije; po obnovení se překreslí.
  const onLost = (e: Event) => e.preventDefault();
  const onRestored = () => onChange();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  function adapt(ms: number) {
    frameTimes.push(ms);
    if (frameTimes.length < 30) return;
    const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
    frameTimes.length = 0;
    let next = dpr;
    if (avg > 26 && dpr > 0.75) next = Math.max(0.75, dpr - 0.25);
    else if (avg < 12 && dpr < maxDpr) next = Math.min(maxDpr, dpr + 0.25);
    if (next !== dpr) {
      dpr = next;
      renderer.setPixelRatio(dpr);
      resize();
    }
  }

  function loop(now: number) {
    raf = 0;
    if (disposed || !visible || !intersecting) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    elapsed += dt;
    const t0 = performance.now();
    // update() vrací true, dokud se kamera (i doběh tlumení) hýbe
    inLoop = true;
    const moving = controls.update();
    inLoop = false;
    opts.onFrame?.(dt, elapsed);
    const animating = opts.continuous?.() ?? false;
    if (animating || needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
      if (animating) adapt(Math.max(dt * 1000, performance.now() - t0));
    }
    // V klidu se smyčka zastaví úplně (žádné prázdné snímky); probudí ji ovládání, invalidate() nebo viditelnost.
    if (!raf && (animating || moving || needsRender)) raf = requestAnimationFrame(loop);
  }

  function schedule() {
    if (raf || disposed || !visible || !intersecting) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  schedule();

  return {
    scene,
    camera,
    renderer,
    controls,
    canvas,
    invalidate: onChange,
    pixelRatio: () => dpr,
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      controls.removeEventListener("change", onChange);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      controls.dispose();
      disposeTree(scene);
      room.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Uvolní geometrie, materiály a textury celého podstromu. */
export function disposeTree(root: THREE.Object3D) {
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    const mat = m.material;
    if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => mats.add(x));
  });
  mats.forEach((m) => {
    for (const v of Object.values(m)) if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose();
    m.dispose();
  });
}
