import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { canvasTex, createStage, loadGltf, std } from "./kit";
import { hero } from "./scenery";
import { contactShadow, damp, dampAngle, easeOutBack, precompile } from "@/lib/three-viewer";
import { prefersReducedMotion } from "@/lib/motion";

// Živý 3D pokoj: místnost a nábytek z Blenderu (umime-art/blender/pokoj3d.py → public/room/3d), každý kus má své
// přirozené místo jako ve skutečném pokoji. Po pokoji chodí hráčův avatar (poskakuje), klik na nábytek ho pošle
// k němu a otevře akci (onPick), klik na podlahu ho tam pošle. Popisek nad nábytkem kreslí React (onLabel).

export type RoomSpot = { x: number; z: number; ry: number };
// x ∈ (-3,5; 3,5), z ∈ (-3; 3); zadní stěna s oknem je z = -3, levá stěna s dveřmi x = -3,5 (dveře kolem z = 1,8).
export const ROOM_SPOTS: Record<string, RoomSpot> = {
  rocketbed: { x: -2.92, z: -1.4, ry: Math.PI / 2 },
  plant: { x: -3.01, z: 2.5, ry: Math.PI / 2 },
  trophy: { x: -1.84, z: -2.74, ry: 0 },
  bookshelf: { x: -0.75, z: -2.79, ry: 0 },
  desk: { x: 0.8, z: -2.6, ry: 0 },
  telescope: { x: 1.94, z: -1.98, ry: -0.6 },
  arcade: { x: 2.89, z: -2.35, ry: -0.55 },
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

// A small, static sky shared by the diorama and its window. No extra asset
// request, moving particles, or draw calls per tree.
function eveningSky() {
  const sky = canvasTex(224, 160, (c) => {
    const dusk = c.createLinearGradient(0, 0, 0, 160);
    dusk.addColorStop(0, "#0b1630");
    dusk.addColorStop(0.42, "#30446d");
    dusk.addColorStop(0.67, "#795475");
    dusk.addColorStop(1, "#101b36");
    c.fillStyle = dusk;
    c.fillRect(0, 0, 224, 160);
    for (let i = 1; i < 80; i++) {
      c.fillStyle = i % 4 ? "#aacbff83" : "#ffd980";
      c.fillRect((i * 73) % 224, (i * i * 19) % 89, 1, 1);
    }
    for (const [layer, color] of ["#29385a", "#172b45", "#0c1a34"].entries()) {
      c.fillStyle = color;
      for (let x = -6; x <= 232; x += 6) {
        const y = Math.round(88 + layer * 17 + 6 * Math.sin(x / 14 + layer) + 3 * Math.cos(x * 5));
        const crown = 3 + layer + Math.abs((x * 7) % 5);
        for (let j = 0; j < crown; j++) c.fillRect(x - j, y + j * 2, 1 + j * 2, 2);
        c.fillRect(x - 3, y + 2 * crown, 7, 160 - y);
      }
    }
  });
  sky.magFilter = THREE.NearestFilter;
  return sky;
}

// One thin, transparent wall panel rather than a mesh/light per bulb.
function garland() {
  const lights = canvasTex(384, 36, (c) => {
    c.lineWidth = 2;
    c.strokeStyle = "#573951";
    c.beginPath();
    for (let x = 0; x <= 384; x++) c.lineTo(x, 6 + Math.sin(x * Math.PI / 192) ** 2 * 11);
    c.stroke();
    for (let x = 12; x < 384; x += 24) {
      const y = Math.round(6 + Math.sin(x * Math.PI / 192) ** 2 * 11);
      c.fillStyle = "#553048";
      c.fillRect(x - 2, y, 4, 5);
      c.shadowColor = "#ffad30";
      c.shadowBlur = 9;
      c.fillStyle = x % 48 === 12 ? "#ffcd65" : "#fff3ad";
      c.fillRect(x - 3, y + 4, 6, 7);
      c.shadowBlur = 0;
    }
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.85, 0.55),
    new THREE.MeshBasicMaterial({ map: lights, transparent: true, depthWrite: false, toneMapped: false }));
  panel.rotation.y = Math.PI / 2;
  panel.position.set(-3.485, 2.49, 0);
  return panel;
}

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
  scene.environmentIntensity = 0.2;
  const sky = eveningSky();
  scene.background = sky;
  // A solid edge beneath the thin floorboards keeps the cutaway grounded.
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.21, 6.14), std("#624134"));
  base.position.set(0, -0.15, -0.06);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(7.31, 0.06, 6.2), std("#d39350"));
  ledge.position.set(0, -0.045, -0.06);
  const shadow = contactShadow(6.7, 0.65, "#050e21");
  shadow.position.y = -0.27;
  scene.add(base, ledge, shadow);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  const home = { theta: 0.65, phi: 0.53, dist: 13.3 };
  const cam = { ...home, target: new THREE.Vector3(0, 0.24, 0) };
  // kamera plynule dohání tažení a kolečko (místo skoků po pixelech); při omezeném pohybu hned
  const view = { theta: cam.theta, phi: cam.phi, dist: cam.dist };
  const reduced = prefersReducedMotion();
  if (reduced) stage.el.style.transition = "none";
  let revealed = false;
  let disposed = false;
  let failed = false;
  let redraw = true;
  const fail = () => {
    if (disposed || failed) return;
    failed = true;
    opts.onFail();
  };

  // ---- světlo: chladný soumrak z okna, teplá lampa
  scene.add(new THREE.HemisphereLight("#b6c6ff", "#55445f", 0.52));
  const sun = new THREE.DirectionalLight("#97b6ff", 1.12);
  sun.position.set(2.5, 6, -6);
  sun.castShadow = true;
  const shadowSize = container.clientWidth < 640 ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight("#bccbff", 0.36);
  fill.position.set(6, 5, 6);
  scene.add(fill);
  const lampLight = new THREE.PointLight("#ffb76d", 5.2, 8, 1.6);
  lampLight.position.set(-1.26, 2, 0.1);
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
  // The shipped mesh has its finished floor ~9.5 cm above its own origin.
  // Align the shell, not the saved layout, with the rug, avatar and pick plane.
  let roomReady = false;
  const shellLoad = loadGltf(MODEL("mistnost")).then((g) => {
    if (disposed) return;
    const shell = prep(g.scene.clone(true), false);
    shell.updateMatrixWorld(true);
    const down = new THREE.Raycaster(new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0, -1, 0), 0, 0.5);
    shell.position.y = -(down.intersectObject(shell, true)[0]?.point.y ?? 0);
    // The window sits between the existing curtains, behind the mullions.
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.18),
      new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }));
    pane.position.set(0.8, 1.65, -2.98);
    shell.add(pane, garland());
    scene.add(shell);
    roomReady = true;
  }).catch(fail);
  loads.push(loadGltf(MODEL("koberec")).then((g) => {
    if (disposed) return;
    const rug = prep(g.scene.clone(true), false);
    rug.position.set(0.3, 0, 0.6);
    scene.add(rug);
  }).catch(() => {}));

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
        .then((gl) => {
          if (disposed) return;
          const item = prep(gl.scene.clone(true));
          // Cosmetic anchors only: clear the piano, wall and door even on hover.
          if (id === "rocketbed" || id === "plant") item.scale.multiplyScalar(0.76);
          g.add(item);
        })
        .catch(() => {}),
    );
  }

  // ---- hrdina: avatar hráče (poskakuje při chůzi), bez modelu postava z městečka
  const heroRoot = new THREE.Group();
  heroRoot.position.set(0.2, 0, 1.3);
  const footShadow = contactShadow(0.37, 0.45);
  footShadow.position.y = 0.022; // Above the rug, independent of the walking bounce.
  scene.add(heroRoot, footShadow);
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
  const fitCamera = () => {
    // Budget the full cutaway at reset and keep the front edge visible on tilt.
    const tilt = Math.max(0, view.phi - home.phi);
    const half = Math.max(0.325 + 0.22 * tilt, (0.455 + 0.035 * tilt) / camera.aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half));
    camera.updateProjectionMatrix();
  };
  const resize = () => {
    size = stage.size();
    redraw = true;
    const { w, h } = size;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fitCamera();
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
    footShadow.position.x = heroRoot.position.x;
    footShadow.position.z = heroRoot.position.z;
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
    const previousPhi = view.phi;
    view.phi = reduced ? cam.phi : damp(view.phi, cam.phi, 9, dt);
    if (view.phi !== previousPhi) fitCamera();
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
  const shellTimer = window.setTimeout(fail, 12000);
  const deadline = new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 4000); });
  const models = Promise.all(loads.map((load) => load.then(() => { redraw = true; })));
  // A slow shell gets its own budget. Late decorations must not hold up entry.
  void Promise.all([shellLoad, Promise.race([models, deadline])])
    .then(() => {
      window.clearTimeout(shellTimer);
      if (disposed || failed) return;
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
      window.clearTimeout(shellTimer);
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
      // The pane shares the sky; stage.dispose owns its map once loaded.
      if (!roomReady) sky.dispose();
      stage.dispose([scene]);
    },
  };
}
