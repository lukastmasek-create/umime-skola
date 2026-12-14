import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { createStage, loadGltf } from "./kit";
import { hero } from "./scenery";
import { damp, dampAngle, easeOutBack, precompile } from "@/lib/three-viewer";
import { prefersReducedMotion } from "@/lib/motion";

// Živý 3D pokoj: místnost a nábytek z Blenderu (umime-art/blender/pokoj3d.py → public/room/3d), každý kus má své
// přirozené místo jako ve skutečném pokoji. Po pokoji chodí hráčův avatar (poskakuje), klik na nábytek ho pošle
// k němu a otevře akci (onPick), klik na podlahu ho tam pošle. Popisek nad nábytkem kreslí React (onLabel).

export type RoomSpot = { x: number; z: number; ry: number };
// x ∈ (-3,5; 3,5), z ∈ (-3; 3); zadní stěna s oknem je z = -3, levá stěna s dveřmi x = -3,5 (dveře kolem z = 1,8).
export const ROOM_SPOTS: Record<string, RoomSpot> = {
  rocketbed: { x: -2.85, z: -1.45, ry: Math.PI / 2 },
  plant: { x: -3.1, z: -2.72, ry: 0 },
  trophy: { x: -1.9, z: -2.76, ry: 0 },
  bookshelf: { x: -0.75, z: -2.79, ry: 0 },
  desk: { x: 0.8, z: -2.6, ry: 0 },
  telescope: { x: 2.1, z: -2.35, ry: -0.6 },
  arcade: { x: 3.0, z: -2.5, ry: -0.55 },
  aquarium: { x: 3.18, z: -0.85, ry: -Math.PI / 2 },
  sofa: { x: 2.95, z: 0.95, ry: -Math.PI / 2 },
  guitar: { x: 3.1, z: 2.35, ry: -0.8 },
  piano: { x: -3.15, z: 0.55, ry: Math.PI / 2 },
  globe: { x: -2.0, z: 2.45, ry: 0.3 },
};
// kam si hrdina stoupne, když jde k nábytku (o kus před jeho přední stranu)
const USE_DIST: Record<string, number> = { rocketbed: 1.0, desk: 1.35, sofa: 1.0, piano: 1.2, aquarium: 0.75, arcade: 0.9 };
const FREE = { x0: -2.2, x1: 2.3, z0: -1.75, z1: 2.6 };

export type CameraAction = "left" | "right" | "reset" | "out" | "in";
export type RoomLabel = { id: string; x: number; y: number };
export type RoomHandle = {
  setPlaced: (ids: string[]) => void;
  select: (id: string | null) => void;
  camera: (action: CameraAction) => void;
  dispose: () => void;
};

const MODEL = (n: string) => `/room/3d/${n}.glb`;
const clampFree = (x: number, z: number) => [THREE.MathUtils.clamp(x, FREE.x0, FREE.x1), THREE.MathUtils.clamp(z, FREE.z0, FREE.z1)] as const;

export function createRoom3D(
  container: HTMLElement,
  opts: {
    avatar: string | null;
    look: number;
    onPick: (id: string) => void;
    onLabel: (label: RoomLabel | null) => void;
    onReady: () => void;
    onFail: () => void;
  },
): RoomHandle | null {
  const stage = createStage(container);
  if (!stage) return null;
  const { renderer } = stage;
  const scene = new THREE.Scene();
  scene.environment = stage.env;
  scene.environmentIntensity = 0.45;
  scene.background = new THREE.Color("#2a2340");
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  const home = { theta: 0.62, phi: 0.62, dist: 11.5 };
  const cam = { ...home, target: new THREE.Vector3(0, 0.9, 0) };
  // kamera plynule dohání tažení a kolečko (místo skoků po pixelech); při omezeném pohybu hned
  const view = { theta: cam.theta, phi: cam.phi, dist: cam.dist };
  const reduced = prefersReducedMotion();
  if (reduced) stage.el.style.transition = "none";
  let revealed = false;
  let disposed = false;
  let redraw = true;
  const fail = () => {
    if (!disposed) opts.onFail();
  };

  // ---- světlo: denní z okna, teplá lampa
  scene.add(new THREE.HemisphereLight("#fff4e0", "#5a4030", 0.85));
  const sun = new THREE.DirectionalLight("#ffe8c8", 2.0);
  sun.position.set(2.5, 6, -6);
  sun.castShadow = true;
  const shadowSize = container.clientWidth < 640 ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight("#cfe0ff", 0.6);
  fill.position.set(6, 5, 6);
  scene.add(fill);
  const lampLight = new THREE.PointLight("#ffd8a0", 6, 8, 1.6);
  lampLight.position.set(0.3, 1.75, 0.4);
  scene.add(lampLight);

  const prep = (root: THREE.Object3D, cast = true) => {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = cast;
      m.receiveShadow = true;
      m.userData.shared = true;
    });
    return root;
  };
  const loads: Promise<unknown>[] = [];
  const add = (name: string, x: number, z: number, cast = true) =>
    loads.push(
      loadGltf(MODEL(name))
        .then((g) => {
          if (disposed) return;
          const r = prep(g.scene.clone(true), cast);
          r.position.set(x, 0, z);
          scene.add(r);
        })
        .catch(() => { if (name === "mistnost") fail(); }),
    );
  add("mistnost", 0, 0, false);
  add("koberec", 0.3, 0.6, false);

  // ---- nábytek
  const furn = new Map<string, THREE.Group>();
  // nově postavený kus „vyskočí“ (měřítko s jemným překmitem), odebraný se schová hned
  const appear = new Map<string, number>();
  const hoverScale = new Map<string, number>();
  for (const [id, s] of Object.entries(ROOM_SPOTS)) {
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.ry;
    g.userData.furn = id;
    g.visible = false;
    scene.add(g);
    furn.set(id, g);
    loads.push(
      loadGltf(MODEL(id))
        .then((gl) => { if (!disposed) g.add(prep(gl.scene.clone(true))); })
        .catch(() => {}),
    );
  }

  // ---- hrdina: avatar hráče (poskakuje při chůzi), bez modelu postava z městečka
  const heroRoot = new THREE.Group();
  heroRoot.position.set(0.2, 0, 1.3);
  scene.add(heroRoot);
  let mixer: THREE.AnimationMixer | null = null;
  let figureUpdate: ((dt: number) => void) | null = null;
  let figurePose: ((p: "chuze" | "stoji") => void) | null = null;
  if (opts.avatar) {
    loads.push(
      loadGltf(opts.avatar)
        .then((g) => {
          if (disposed) return;
          const r = prep(cloneSkinned(g.scene));
          const size = new THREE.Box3().setFromObject(r).getSize(new THREE.Vector3());
          r.scale.multiplyScalar(1.15 / Math.max(0.01, size.y));
          heroRoot.add(r);
          mixer = new THREE.AnimationMixer(r);
          const idle = g.animations.find((c) => c.name === "klid");
          if (idle) mixer.clipAction(idle).play();
        })
        .catch(() => {}),
    );
  } else {
    loads.push(
      hero(opts.look)
        .then((f) => {
          if (disposed) return;
          f.root.scale.multiplyScalar(1.2 / 1.6);
          f.root.rotation.y = -Math.PI / 2; // postava z městečka hledí k +x, ve skupině má hledět k +z
          heroRoot.add(f.root);
          figureUpdate = f.update;
          figurePose = f.pose;
        })
        .catch(() => {}),
    );
  }

  // ---- chůze: přímo k cíli (volná plocha uprostřed), u nábytku se otočí k němu
  let target: THREE.Vector3 | null = null;
  let arriveId: string | null = null;
  let selected: string | null = null;
  let idleT = 3;
  const standSpot = (id: string) => {
    const s = ROOM_SPOTS[id];
    const d = USE_DIST[id] ?? 0.85;
    const [x, z] = clampFree(s.x + Math.sin(s.ry) * d, s.z + Math.cos(s.ry) * d);
    return new THREE.Vector3(x, 0, z);
  };
  function walkTo(id: string) {
    if (!furn.get(id)?.visible) return;
    redraw = true;
    target = standSpot(id);
    arriveId = id;
  }

  // ---- ovládání
  const el = renderer.domElement;
  // Svislé gesto i přiblížení dvěma prsty patří stránce.
  el.style.touchAction = "pan-y pinch-zoom";
  el.style.cursor = "grab";
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let hovered: string | null = null;
  const toNdc = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  };
  const pickFurn = (e: PointerEvent) => {
    toNdc(e);
    for (const h of ray.intersectObjects([...furn.values()].filter((g) => g.visible), true)) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.furn) o = o.parent;
      if (o) return o.userData.furn as string;
    }
    return null;
  };
  const turn = (step: number) => {
    cam.theta = THREE.MathUtils.clamp(cam.theta + step, 0.05, 1.45);
    redraw = true;
  };
  const zoom = (step: number) => {
    cam.dist = THREE.MathUtils.clamp(cam.dist + step, 7, 16);
    redraw = true;
  };
  let drag: { id: number; x: number; y: number; moved: number } | null = null;
  const clearHover = () => {
    hovered = null;
    redraw = true;
    el.style.cursor = "grab";
  };
  const cancel = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    clearHover();
  };
  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    hovered = null;
    redraw = true;
    el.style.cursor = "grabbing";
    el.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (drag) {
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (drag.moved < 6) return;
      turn(-dx * 0.005);
      if (e.pointerType !== "touch") cam.phi = THREE.MathUtils.clamp(cam.phi + dy * 0.003, 0.3, 1.1);
      return;
    }
    if (e.pointerType === "touch") return;
    const id = pickFurn(e);
    if (hovered !== id) redraw = true;
    hovered = id;
    el.style.cursor = hovered ? "pointer" : "grab";
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const click = drag.moved < 6;
    cancel(e);
    const r = el.getBoundingClientRect();
    if (!click || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const id = pickFurn(e);
    if (id) {
      // Nový výběr se vrátí přes select() stejně jako volba na polici.
      if (id === selected) walkTo(id);
      opts.onPick(id);
      return;
    }
    const p = ray.ray.intersectPlane(floorPlane, new THREE.Vector3());
    if (p && Math.abs(p.x) <= 3.5 && Math.abs(p.z) <= 3) {
      const [x, z] = clampFree(p.x, p.z);
      target = new THREE.Vector3(x, 0, z);
      arriveId = null;
    }
  };
  const onWheel = (e: WheelEvent) => {
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    zoom(Math.sign(e.deltaY || e.deltaX) * 0.8);
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("lostpointercapture", cancel);
  el.addEventListener("pointerleave", clearHover);
  el.addEventListener("wheel", onWheel, { passive: false });
  el.addEventListener("webglcontextlost", fail);

  let size = stage.size();
  const resize = () => {
    size = stage.size();
    redraw = true;
    const { w, h } = size;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Celá podlaha i zadní stěna se musí vejít také do téměř čtvercového výřezu.
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.45, 0.51 / camera.aspect)));
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // ---- smyčka
  let lastLabel: RoomLabel | null = null;
  const v = new THREE.Vector3();
  let raf = 0;
  let last = performance.now();
  let time = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // mimo obrazovku nebo na skryté záložce se nic nepočítá ani nekreslí
    // Bez pohybu stačí přerenderovat po změně kamery, výběru nebo modelu.
    if (!revealed || (reduced && !redraw) || !stage.active()) return;
    redraw = false;
    time += dt;
    // samo se občas projde po pokoji
    if (!reduced && !selected && !target && (idleT -= dt) <= 0) {
      const [x, z] = clampFree(THREE.MathUtils.randFloat(FREE.x0, FREE.x1), THREE.MathUtils.randFloat(FREE.z0, FREE.z1));
      target = new THREE.Vector3(x, 0, z);
      idleT = 5 + Math.random() * 6;
    }
    let walking = false;
    if (target) {
      const d = v.copy(target).sub(heroRoot.position);
      d.y = 0;
      const len = d.length();
      const step = reduced ? len : 1.6 * dt;
      if (len <= step) {
        heroRoot.position.x = target.x;
        heroRoot.position.z = target.z;
        target = null;
        if (arriveId) {
          const s = ROOM_SPOTS[arriveId];
          heroRoot.rotation.y = Math.atan2(s.x - heroRoot.position.x, s.z - heroRoot.position.z);
          idleT = 5;
          arriveId = null;
        }
      } else {
        heroRoot.position.addScaledVector(d.normalize(), step);
        heroRoot.rotation.y = dampAngle(heroRoot.rotation.y, Math.atan2(d.x, d.z), 10, dt);
        walking = true;
      }
    }
    // poskakování avatara při chůzi, jemné pohupování na místě
    heroRoot.position.y = walking && !figurePose ? Math.abs(Math.sin(time * 9)) * 0.08 : 0;
    heroRoot.rotation.z = walking && !figurePose ? Math.sin(time * 9) * 0.06 : 0;
    figurePose?.(walking ? "chuze" : "stoji");
    if (!reduced) {
      figureUpdate?.(dt);
      (mixer as THREE.AnimationMixer | null)?.update(dt);
    }
    for (const [id, g] of furn) {
      if (!g.visible) continue;
      const hs = reduced ? 1 : damp(hoverScale.get(id) ?? 1, id === (hovered ?? selected) ? 1.04 : 1, 10, dt);
      hoverScale.set(id, hs);
      let a = appear.get(id) ?? 1;
      if (a < 1) {
        a = Math.min(1, a + dt / 0.5);
        appear.set(id, a);
      }
      g.scale.setScalar(hs * (a < 1 ? Math.max(0.001, easeOutBack(Math.max(0, a))) : 1));
    }
    view.theta = reduced ? cam.theta : damp(view.theta, cam.theta, 9, dt);
    view.phi = reduced ? cam.phi : damp(view.phi, cam.phi, 9, dt);
    view.dist = reduced ? cam.dist : damp(view.dist, cam.dist, 9, dt);
    camera.position.set(cam.target.x + Math.sin(view.theta) * Math.cos(view.phi) * view.dist, cam.target.y + Math.sin(view.phi) * view.dist, cam.target.z + Math.cos(view.theta) * Math.cos(view.phi) * view.dist);
    camera.lookAt(cam.target);
    renderer.render(scene, camera);
    // Promítat jen jeden popisek; žádné čtení layoutu ani zápis do DOM v klidu.
    const id = hovered ?? selected;
    if (id && furn.get(id)?.visible) {
      const s = ROOM_SPOTS[id];
      v.set(s.x, 2.1, s.z).project(camera);
      if (Math.abs(v.x) <= 1 && v.z < 1 && v.y >= -1) {
        const x = Math.round(((v.x + 1) / 2) * size.w);
        const y = Math.round(((1 - v.y) / 2) * size.h);
        if (!lastLabel || id !== lastLabel.id || x !== lastLabel.x || y !== lastLabel.y) {
          lastLabel = { id, x, y };
          opts.onLabel(lastLabel);
        }
        return;
      }
    }
    if (lastLabel) {
      lastLabel = null;
      opts.onLabel(null);
    }
  };
  // shadery a textury se připraví předem, ať první snímek po odkrytí nezadrhne
  let timer: number;
  const deadline = new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 4000); });
  const models = Promise.all(loads.map((load) => load.then(() => { redraw = true; })));
  void Promise.race([models, deadline])
    .then(() => {
      if (disposed) return;
      resize();
      camera.position.set(cam.target.x + Math.sin(view.theta) * Math.cos(view.phi) * view.dist, cam.target.y + Math.sin(view.phi) * view.dist, cam.target.z + Math.cos(view.theta) * Math.cos(view.phi) * view.dist);
      camera.lookAt(cam.target);
      precompile(renderer, scene, camera);
      revealed = true;
      stage.el.style.opacity = "1";
      window.clearTimeout(timer);
      opts.onReady();
    }).catch(fail);
  raf = requestAnimationFrame(frame);

  return {
    setPlaced(ids) {
      redraw = true;
      for (const [id, g] of furn) {
        const on = ids.includes(id);
        // až po odkrytí scény: nově postavený kus naskočí s pružinou, při prvním načtení už stojí
        if (on && !g.visible && revealed && !reduced) {
          appear.set(id, 0);
          g.scale.setScalar(0.001);
        }
        if (!on) appear.delete(id);
        g.visible = on;
      }
    },
    select(id) {
      redraw = true;
      selected = id && furn.get(id)?.visible ? id : null;
      if (selected) walkTo(selected);
      else if (arriveId) {
        target = null;
        arriveId = null;
      }
    },
    camera(action) {
      clearHover();
      if (action === "reset") Object.assign(cam, home);
      else if (action === "left" || action === "right") turn(action === "left" ? 0.23 : -0.23);
      else zoom(action === "in" ? -1.25 : 1.25);
    },
    dispose() {
      disposed = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", cancel);
      el.removeEventListener("lostpointercapture", cancel);
      el.removeEventListener("pointerleave", clearHover);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("webglcontextlost", fail);
      stage.dispose([scene]);
    },
  };
}
