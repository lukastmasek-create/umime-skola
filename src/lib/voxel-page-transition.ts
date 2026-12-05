import * as THREE from "three";
import { snapshotViewport, type PageSnapshot } from "./voxel-page-snapshot";
import { prefersReducedMotion } from "./motion";

/**
 * Page-to-page voxel rebuild. The current viewport becomes a wall of cubes whose front faces carry
 * the page image, so the hand-over is invisible. The page is taken apart from the top layer down
 * (details, then cards, then panels, then the backdrop): cubes pop toward the viewer and fall
 * away. Meanwhile the route changes underneath, the destination is captured the same way, and it
 * is rebuilt from the bottom layer up: backdrop first, then panels, cards and finally the fine
 * details, each cube dropping in and settling with a small squash. The overlay then fades onto
 * the real page.
 *
 * All motion runs in the vertex shader from per-cube constants and one time uniform, so a frame
 * costs no CPU work per cube. Imperative on purpose: the overlay lives on <body> and outlives the
 * page component that started it. One transition runs at a time.
 */

export type VoxelTransitionOptions = {
  /** Match the route and its filters before capturing the destination. */
  destination: URL;
  /** Starts the client navigation, e.g. () => router.push(href). */
  navigate: () => void;
  /** Viewport point the sweep starts from (usually the click). */
  origin?: { x: number; y: number };
};

// Cubes per page: ~10k on desktop (two pages ≈ 240k triangles), ~5k on touch screens.
const TARGET_CUBES_FINE = 10000;
const TARGET_CUBES_COARSE = 5000;
const MAX_CUBES = 14000;
const MIN_CELL = 8;
const MAX_TEXTURE = 4096;

const LEAVE_SPAN = .72;
const LEAVE_LIFE = 1.3;
/** Seconds after a cube starts leaving before its cell may be rebuilt. */
const LEAVE_CLEAR = .22;
const BUILD_SPAN = 1.15;
const BUILD_LIFE = .74;
const MIN_BUILD_START = .55;
const ARRIVAL_TIMEOUT_MS = 2500;
const STAGE_TIMEOUT_MS = 900;
const FADE_IN = .12;
const FADE_OUT = .38;
const MAX_STEP = 1 / 30;
const VOID = new THREE.Color("#060a19");

let cancelActive: (() => void) | null = null;

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uCell;
uniform vec2 uGrid;
uniform vec2 uView;
uniform float uFall;
attribute vec2 aCell;
attribute vec3 aAverage;
attribute vec4 aAnim;
varying vec2 vPageUv;
varying vec2 vUv;
varying vec3 vAverage;
varying float vFront;
varying float vShade;
varying float vActive;

vec3 turn(vec3 v, vec3 axis, float angle) {
  float c = cos(angle), s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  vec3 home = vec3((aCell.x + .5) * uCell, -(aCell.y + .5) * uCell, 0.0);
  float t = uTime - aAnim.x;
  vec3 axis = normalize(vec3(aAnim.y - .5, aAnim.z - .5, (aAnim.w - .5) * .6) + vec3(1e-4, 0.0, 0.0));
  vec3 offset = vec3(0.0);
  float angle = 0.0;
  vec3 size = vec3(uCell);
  float active = 0.0;
#ifdef LEAVE
  if (t > LIFE) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  float tp = max(t, 0.0);
  float pop = smoothstep(0.0, .24, tp);
  float tf = max(tp - .12, 0.0);
  offset = vec3(
    (aAnim.y - .5) * uCell * 7.0 * tf,
    -.5 * uFall * tf * tf + (aAnim.z - .2) * uCell * 3.0 * tf,
    pop * uCell * (1.0 + aAnim.w * 1.8) + uCell * 4.0 * tf
  );
  angle = (aAnim.w - .5) * 5.0 * tf + (aAnim.w - .5) * 3.0 * tf * tf;
  size *= (1.0 - .1 * pop) * (1.0 - smoothstep(LIFE - .4, LIFE, tp));
  active = pop;
#else
  if (t < 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  float p = clamp(t / LIFE, 0.0, 1.0);
  float rest = pow(1.0 - p, 3.0);
  vec3 from = vec3(
    (aAnim.y - .5) * uCell * 9.0,
    uView.y * (.32 + aAnim.z * .28),
    uCell * (9.0 + aAnim.w * 14.0)
  );
  offset = vec3(from.x * rest, from.y * rest, from.z * pow(rest, .6));
  angle = (aAnim.w - .5) * 2.6 * rest;
  float grow = smoothstep(0.0, .3, p);
  float impact = sin(clamp((p - .74) / .26, 0.0, 1.0) * 3.14159265);
  size *= mix(.5, 1.0, grow) * vec3(1.0 + .07 * impact, 1.0 + .07 * impact, 1.0 - .4 * impact);
  active = 1.0 - smoothstep(.62, 1.0, p);
#endif
  vec3 local = turn(position * size, axis, angle);
  vec3 n = turn(normal, axis, angle);
  vec3 world = home + offset + local;

  vFront = step(.5, normal.z);
  vUv = uv;
  vPageUv = vec2((aCell.x + uv.x) / uGrid.x, 1.0 - (aCell.y + 1.0 - uv.y) / uGrid.y);
  vAverage = aAverage;
  float lit = 1.0 + .14 * max(n.y, 0.0) - .36 * max(-n.y, 0.0) - .24 * abs(n.x) - .34 * max(-n.z, 0.0);
  vShade = mix(1.0, lit, clamp(active * 1.4, 0.0, 1.0));
  vActive = active;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

// Colors stay in sRGB end to end, so a resting front face is exactly the captured page.
const FRAGMENT = /* glsl */ `
uniform sampler2D uPage;
uniform vec3 uEnergy;
varying vec2 vPageUv;
varying vec2 vUv;
varying vec3 vAverage;
varying float vFront;
varying float vShade;
varying float vActive;
void main() {
  vec3 base = vFront > .5 ? texture2D(uPage, vPageUv).rgb : vAverage;
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float rim = 1.0 - smoothstep(0.0, .12, edge);
  vec3 color = base * vShade * (1.0 - .18 * rim * vActive) + uEnergy * rim * vActive * .18;
  gl_FragColor = vec4(color, 1.0);
}`;

function hash(i: number, salt: number) {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function samePath(a: string, b: string) {
  const trim = (p: string) => p.replace(/\/+$/, "") || "/";
  return trim(a) === trim(b);
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

type Layer = {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  texture: THREE.CanvasTexture;
};

function buildLayer(
  box: THREE.BoxGeometry,
  snapshot: PageSnapshot,
  delays: Float32Array,
  mode: "LEAVE" | "BUILD",
  uniforms: { cell: number; view: THREE.Vector2; fall: number },
): Layer {
  const { cols, rows } = snapshot;
  const count = cols * rows;
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = box.index;
  geometry.setAttribute("position", box.getAttribute("position"));
  geometry.setAttribute("normal", box.getAttribute("normal"));
  geometry.setAttribute("uv", box.getAttribute("uv"));
  geometry.instanceCount = count;

  const cells = new Float32Array(count * 2);
  const anim = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    cells[i * 2] = i % cols;
    cells[i * 2 + 1] = Math.floor(i / cols);
    anim[i * 4] = delays[i];
    anim[i * 4 + 1] = hash(i, mode === "LEAVE" ? 1 : 4);
    anim[i * 4 + 2] = hash(i, mode === "LEAVE" ? 2 : 5);
    anim[i * 4 + 3] = hash(i, mode === "LEAVE" ? 3 : 6);
  }
  geometry.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
  geometry.setAttribute("aAverage", new THREE.InstancedBufferAttribute(snapshot.average, 3));
  geometry.setAttribute("aAnim", new THREE.InstancedBufferAttribute(anim, 4));

  const texture = new THREE.CanvasTexture(snapshot.image);
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    defines: mode === "LEAVE" ? { LEAVE: "", LIFE: LEAVE_LIFE.toFixed(3) } : { LIFE: BUILD_LIFE.toFixed(3) },
    uniforms: {
      uTime: { value: 0 },
      uCell: { value: uniforms.cell },
      uGrid: { value: new THREE.Vector2(cols, rows) },
      uView: { value: uniforms.view },
      uFall: { value: uniforms.fall },
      uPage: { value: texture },
      uEnergy: { value: new THREE.Color("#7fe3ff") },
    },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, texture };
}

/**
 * Delays (s) per cube. Teardown: top layers and busy cells first, swept from the click outward.
 * Rebuild: backdrop first, then each stacked layer, detail last, swept from the click outward.
 */
function orderDelays(snapshot: PageSnapshot, cell: number, origin: { x: number; y: number }, span: number, build: boolean) {
  const { cols, rows, depth, detail } = snapshot;
  const count = cols * rows;
  const vw = cols * cell, vh = rows * cell;
  const far = Math.max(
    Math.hypot(origin.x, origin.y), Math.hypot(vw - origin.x, origin.y),
    Math.hypot(origin.x, vh - origin.y), Math.hypot(vw - origin.x, vh - origin.y),
  ) || 1;
  const delays = new Float32Array(count);
  let max = 0;
  for (let i = 0; i < count; i++) {
    const x = (i % cols + .5) * cell;
    const y = (Math.floor(i / cols) + .5) * cell;
    const sweep = Math.hypot(x - origin.x, y - origin.y) / far;
    const layer = build ? depth[i] * .55 + detail[i] * .3 : (1 - depth[i]) * .45 + (1 - detail[i]) * .15;
    const key = layer + sweep * .5 + hash(i, build ? 8 : 7) * .06;
    delays[i] = key;
    if (key > max) max = key;
  }
  const scale = max > 0 ? span / max : 0;
  for (let i = 0; i < count; i++) delays[i] *= scale;
  return delays;
}

export async function runVoxelPageTransition({ destination, navigate, origin }: VoxelTransitionOptions): Promise<void> {
  if (typeof window === "undefined") return;
  if (cancelActive) {
    cancelActive();
    navigate();
    return;
  }
  const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (prefersReducedMotion(systemMotion) || document.hidden) {
    navigate();
    return;
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const target = coarse ? TARGET_CUBES_COARSE : TARGET_CUBES_FINE;
  let cell = Math.max(MIN_CELL, Math.ceil(Math.sqrt((vw * vh) / target)));
  while (Math.ceil(vw / cell) * Math.ceil(vh / cell) > MAX_CUBES) cell++;
  const cols = Math.ceil(vw / cell);
  const rows = Math.ceil(vh / cell);
  const textureScale = Math.min(window.devicePixelRatio || 1, 1.5, MAX_TEXTURE / (cols * cell), MAX_TEXTURE / (rows * cell));
  const start = origin ?? { x: vw / 2, y: vh / 2 };

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    navigate();
    return;
  }
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.voxelTransition = "";
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    zIndex: "2147483000",
    pointerEvents: "auto",
    cursor: "progress",
    opacity: "0",
  } satisfies Partial<CSSStyleDeclaration>);
  const previousCursor = document.documentElement.style.cursor;
  document.documentElement.style.cursor = "progress";

  const box = new THREE.BoxGeometry(1, 1, 1);
  const layers: Layer[] = [];
  let cancelled = false;
  let navigated = false;
  const cancel = () => { cancelled = true; };
  cancelActive = cancel;
  window.addEventListener("popstate", cancel);
  const cleanup = () => {
    cancel();
    window.removeEventListener("popstate", cancel);
    canvas.remove();
    for (const layer of layers) {
      layer.mesh.geometry.dispose();
      layer.mesh.material.dispose();
      layer.texture.dispose();
    }
    box.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    document.documentElement.style.cursor = previousCursor;
    cancelActive = null;
  };

  try {
    const before = await snapshotViewport(cols, rows, cell, textureScale, canvas);
    if (cancelled) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(vw, vh, false);
    renderer.setClearColor(VOID, 1);

    // World units are CSS pixels; x grows right, y grows up (screen y negated), z faces the viewer.
    // At z = 0 the camera maps world pixels 1:1 onto the viewport.
    const fov = 30;
    const distance = (vh / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const camera = new THREE.PerspectiveCamera(fov, vw / vh, 10, distance + 6000);
    camera.position.set(vw / 2, -vh / 2, distance);
    camera.lookAt(vw / 2, -vh / 2, 0);

    const view = new THREE.Vector2(vw, vh);
    const shared = { cell, view, fall: vh * 2.3 };
    const scene = new THREE.Scene();
    const leaveDelays = orderDelays(before, cell, start, LEAVE_SPAN, false);
    const leave = buildLayer(box, before, leaveDelays, "LEAVE", shared);
    layers.push(leave);
    scene.add(leave.mesh);

    renderer.compile(scene, camera);
    renderer.render(scene, camera);
    document.body.appendChild(canvas);

    navigate();
    navigated = true;

    // Capture the requested tab and give the visible stage a chance to draw before the rebuild.
    let build: Layer | null = null;
    let buildReady = false;
    const navigationStarted = performance.now();
    const atDestination = () => samePath(location.pathname, destination.pathname) && location.search === destination.search;
    const stageLoading = () => {
      const stage = document.querySelector("[data-voxel-loading]");
      if (!stage) return false;
      const rect = stage.getBoundingClientRect();
      return rect.top < vh && rect.bottom > 0;
    };
    void (async () => {
      try {
        while (!cancelled && !atDestination() && performance.now() - navigationStarted < ARRIVAL_TIMEOUT_MS) {
          await nextFrame();
        }
        if (cancelled || !atDestination()) return;
        await Promise.race([document.fonts.ready, wait(220)]);
        await nextFrame();
        const stageDeadline = performance.now() + STAGE_TIMEOUT_MS;
        while (!cancelled && stageLoading() && performance.now() < stageDeadline) {
          await nextFrame();
        }
        if (cancelled || !atDestination()) return;
        const after = await snapshotViewport(cols, rows, cell, textureScale, canvas);
        if (cancelled || !atDestination()) return;
        build = buildLayer(box, after, orderDelays(after, cell, start, BUILD_SPAN, true), "BUILD", shared);
        layers.push(build);
        build.mesh.visible = false;
        scene.add(build.mesh);
        renderer.compile(scene, camera);
      } catch {
        build = null;
      } finally {
        buildReady = true;
      }
    })();

    // A cell is rebuilt only after its old cube has popped clear, so the two never share a spot.
    const scheduleBuild = (layer: Layer, at: number) => {
      const attribute = layer.mesh.geometry.getAttribute("aAnim") as THREE.InstancedBufferAttribute;
      const anim = attribute.array as Float32Array;
      let latest = 0;
      for (let i = 0; i < leaveDelays.length; i++) {
        const delay = Math.max(anim[i * 4], leaveDelays[i] + LEAVE_CLEAR - at);
        anim[i * 4] = delay;
        if (delay > latest) latest = delay;
      }
      attribute.needsUpdate = true;
      return latest;
    };

    let elapsed = 0;
    let buildAt = -1;
    let buildEnd = 0;
    let doneAt = -1;
    let last = performance.now();
    await new Promise<void>((resolve, reject) => {
      const tick = (now: number) => {
        if (cancelled || window.innerWidth !== vw || window.innerHeight !== vh || prefersReducedMotion(systemMotion) || renderer.getContext().isContextLost()) {
          resolve();
          return;
        }
        elapsed += Math.min(MAX_STEP, Math.max(0, (now - last) / 1000));
        last = now;
        if (buildAt < 0 && buildReady && elapsed >= MIN_BUILD_START) {
          buildAt = elapsed;
          if (build) {
            buildEnd = scheduleBuild(build, buildAt) + BUILD_LIFE;
            build.mesh.visible = true;
          }
        }
        leave.mesh.material.uniforms.uTime.value = elapsed;
        if (build && buildAt >= 0) build.mesh.material.uniforms.uTime.value = elapsed - buildAt;
        const leaveDone = elapsed >= LEAVE_SPAN + LEAVE_LIFE;
        if (leaveDone) leave.mesh.visible = false;
        if (doneAt < 0 && buildAt >= 0 && leaveDone && elapsed >= buildAt + buildEnd) doneAt = elapsed;

        try {
          renderer.render(scene, camera);
        } catch (error) {
          reject(error);
          return;
        }
        if (doneAt < 0) {
          canvas.style.opacity = String(smooth(elapsed / FADE_IN));
        } else {
          const out = smooth((elapsed - doneAt - .05) / FADE_OUT);
          canvas.style.opacity = String(1 - out);
          if (out >= 1) {
            resolve();
            return;
          }
        }
        requestAnimationFrame(tick);
      };
      last = performance.now();
      requestAnimationFrame(tick);
    });
  } catch {
    if (!cancelled && !navigated) navigate();
  } finally {
    cleanup();
  }
}
