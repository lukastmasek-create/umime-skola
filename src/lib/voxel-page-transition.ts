import * as THREE from "three";
import { snapshotViewport, type PageSnapshot } from "./voxel-page-snapshot";

/**
 * Page-to-page voxel transition. The current viewport is rebuilt as a wall of cubes that matches
 * the page, the cubes lift off in a ripple from the click, the route changes underneath, and the
 * cubes flip over and land in the colors of the new page before the overlay fades away.
 *
 * Imperative on purpose: the overlay lives on <body> and must outlive the page component that
 * started it. One transition runs at a time.
 */

export type VoxelTransitionOptions = {
  /** Destination pathname (with locale), used to detect that the new page is on screen. */
  pathname: string;
  /** Starts the client navigation, e.g. () => router.push(href). */
  navigate: () => void;
  /** Viewport point the ripple starts from (usually the click). */
  origin?: { x: number; y: number };
};

// About 12k cubes on a desktop viewport (~140k triangles), half that on touch screens.
const TARGET_CUBES_FINE = 12000;
const TARGET_CUBES_COARSE = 6000;
const MAX_CUBES = 16000;
const MIN_CELL = 8;
const RIPPLE = .42;
const LIFT_TIME = .62;
const LAND_TIME = .74;
const MIN_AIRBORNE = .95;
const SETTLE_MS = 380;
const ARRIVAL_TIMEOUT_MS = 7000;
const FADE_TIME = .3;
const MAX_STEP = 1 / 20;
const VOID = new THREE.Color("#070b1c");

let running = false;

const VERTEX = /* glsl */ `
attribute vec3 aColorA;
attribute vec3 aColorB;
attribute vec2 aState;
varying vec3 vColor;
varying vec3 vNormal;
varying vec2 vUv;
varying float vActive;
void main() {
  vColor = aState.x < .5 ? aColorA : aColorB;
  vActive = aState.y;
  vUv = uv;
  vNormal = normalize(mat3(instanceMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`;

// Colors stay in sRGB end to end so a resting cube face is exactly the sampled page color.
const FRAGMENT = /* glsl */ `
uniform vec3 uEnergy;
varying vec3 vColor;
varying vec3 vNormal;
varying vec2 vUv;
varying float vActive;
void main() {
  vec3 n = normalize(vNormal);
  float shade = 1.0 + .14 * max(n.y, 0.0) - .34 * max(-n.y, 0.0) - .22 * abs(n.x) - .3 * max(-n.z, 0.0);
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float rim = 1.0 - smoothstep(.0, .14, edge);
  shade = mix(1.0, shade, vActive) * (1.0 - .16 * rim * vActive);
  vec3 color = vColor * shade + uEnergy * rim * vActive * .42;
  gl_FragColor = vec4(color, 1.0);
}`;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}
function easeInOutCubic(t: number) {
  return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
/** 0 → 1 with a little overshoot past 1 before settling. */
function easeOutBack(t: number) {
  const c = 1.5;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
}
/** Hash-based random in [0, 1) so every cube keeps the same personality across frames. */
function rand(i: number, salt: number) {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function samePath(a: string, b: string) {
  const trim = (p: string) => decodeURIComponent(p).replace(/\/+$/, "") || "/";
  return trim(a) === trim(b);
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
}

export async function runVoxelPageTransition({ pathname, navigate, origin }: VoxelTransitionOptions): Promise<void> {
  if (running || typeof window === "undefined" || reducedMotion()) {
    if (!running) navigate();
    return;
  }
  running = true;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const target = coarse ? TARGET_CUBES_COARSE : TARGET_CUBES_FINE;
  let cell = Math.max(MIN_CELL, Math.ceil(Math.sqrt((vw * vh) / target)));
  while (Math.ceil(vw / cell) * Math.ceil(vh / cell) > MAX_CUBES) cell++;
  const cols = Math.ceil(vw / cell);
  const rows = Math.ceil(vh / cell);
  const count = cols * rows;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    running = false;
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

  const before = snapshotViewport(cols, rows, cell, canvas);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(vw, vh, false);
  renderer.setClearColor(VOID, 1);

  // World units are CSS pixels; x grows right, y grows up (screen y is negated), z faces the viewer.
  const fov = 32;
  const distance = (vh / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const camera = new THREE.PerspectiveCamera(fov, vw / vh, 10, distance + 4000);
  camera.position.set(vw / 2, -vh / 2, distance);
  camera.lookAt(vw / 2, -vh / 2, 0);

  const scene = new THREE.Scene();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const colorA = new Float32Array(count * 3);
  const colorB = new Float32Array(count * 3);
  const state = new Float32Array(count * 2);
  colorA.set(before.colors);
  colorB.set(before.colors);
  geometry.setAttribute("aColorA", new THREE.InstancedBufferAttribute(colorA, 3));
  const colorBAttribute = new THREE.InstancedBufferAttribute(colorB, 3);
  geometry.setAttribute("aColorB", colorBAttribute);
  const stateAttribute = new THREE.InstancedBufferAttribute(state, 2);
  stateAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aState", stateAttribute);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uEnergy: { value: new THREE.Color("#7fe3ff") } },
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // Per-cube constants.
  const ox = origin?.x ?? vw / 2;
  const oy = origin?.y ?? vh / 2;
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(vw - ox, oy), Math.hypot(ox, vh - oy), Math.hypot(vw - ox, vh - oy)) || 1;
  const homeX = new Float32Array(count);
  const homeY = new Float32Array(count);
  const delayA = new Float32Array(count);
  const delayB = new Float32Array(count);
  const lift = new Float32Array(count);
  const axes: THREE.Vector3[] = new Array(count);
  const spin = new Float32Array(count);
  const driftX = new Float32Array(count);
  const driftY = new Float32Array(count);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const sx = (col + .5) * cell;
      const sy = (row + .5) * cell;
      homeX[i] = sx;
      homeY[i] = -sy;
      const dx = sx - ox;
      const dy = sy - oy;
      const d = Math.hypot(dx, dy);
      const reach = d / far;
      delayA[i] = reach * RIPPLE + rand(i, 1) * .07;
      delayB[i] = reach * RIPPLE + rand(i, 2) * .07;
      // Stacked UI (cards on panels) rises higher so the layout reads as terraces of voxels.
      lift[i] = cell * (2.2 + before.depth[i] * 7 + rand(i, 3) * 3.5) * (1.15 - reach * .45);
      axes[i] = new THREE.Vector3(rand(i, 4) - .5, rand(i, 5) - .5, (rand(i, 6) - .5) * .4).normalize();
      spin[i] = (.35 + rand(i, 7) * .9) * Math.PI * (rand(i, 8) < .5 ? -1 : 1);
      const push = cell * (.6 + rand(i, 9) * 1.6);
      driftX[i] = d > 0 ? (dx / d) * push : 0;
      driftY[i] = d > 0 ? -(dy / d) * push : 0;
    }
  }

  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const tumble = new THREE.Quaternion();
  const flip = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const xAxis = new THREE.Vector3(1, 0, 0);

  // Timeline state.
  let elapsed = 0;
  let landAt = -1;
  let doneAt = -1;
  let after: PageSnapshot | null = null;
  let fade = 0;

  const writeFrame = () => {
    const landing = landAt >= 0;
    for (let i = 0; i < count; i++) {
      const pA = easeOutCubic(clamp01((elapsed - delayA[i]) / LIFT_TIME));
      const pB = landing ? clamp01((elapsed - landAt - delayB[i]) / LAND_TIME) : 0;
      const fall = easeInOutCubic(pB);
      const air = pA * (1 - fall);
      const bob = Math.sin(elapsed * 2.4 + i * .37) * cell * .35 * air;
      position.set(
        homeX[i] + driftX[i] * air,
        homeY[i] + driftY[i] * air,
        lift[i] * air + bob,
      );
      tumble.setFromAxisAngle(axes[i], spin[i] * air + Math.sin(elapsed * 1.7 + i) * .18 * air);
      // The landing flip turns each cube half over around X so the new color rolls in from behind.
      const turn = easeOutBack(clamp01(pB / .85));
      flip.setFromAxisAngle(xAxis, Math.PI * turn);
      quaternion.multiplyQuaternions(flip, tumble);
      const shrink = 1 - .2 * air;
      const impact = pB > .78 ? Math.sin(((pB - .78) / .22) * Math.PI) : 0;
      scale.set(cell * shrink * (1 + .1 * impact), cell * shrink * (1 + .1 * impact), cell * shrink * (1 - .45 * impact));
      if (pB >= 1) {
        quaternion.identity();
        position.set(homeX[i], homeY[i], 0);
        scale.set(cell, cell, cell);
      }
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(i, matrix);
      // Swap colors when the cube is edge-on, half way through its flip.
      state[i * 2] = turn > .5 ? 1 : 0;
      state[i * 2 + 1] = Math.min(1, air * 1.6 + impact * .5);
    }
    mesh.instanceMatrix.needsUpdate = true;
    stateAttribute.needsUpdate = true;
  };

  const cleanup = () => {
    canvas.remove();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    running = false;
  };

  writeFrame();
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  document.body.appendChild(canvas);

  try {
    navigate();
  } catch {
    // Navigation errors surface on the destination; the overlay still lands and leaves.
  }

  // Wait for the destination, then let it render, load fonts and finish its own entry motion.
  const navigationStarted = performance.now();
  void (async () => {
    while (!samePath(location.pathname, pathname) && performance.now() - navigationStarted < ARRIVAL_TIMEOUT_MS) {
      await nextFrame();
    }
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, SETTLE_MS))]);
    await new Promise((r) => setTimeout(r, SETTLE_MS));
    await nextFrame();
    after = snapshotViewport(cols, rows, cell, canvas);
  })();

  let last = performance.now();
  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const step = Math.min(MAX_STEP, Math.max(0, (now - last) / 1000));
      last = now;
      elapsed += step;
      if (landAt < 0 && after && elapsed >= MIN_AIRBORNE) {
        colorB.set(after.colors);
        colorBAttribute.needsUpdate = true;
        landAt = elapsed;
      }
      if (landAt >= 0 && doneAt < 0 && elapsed >= landAt + RIPPLE + .07 + LAND_TIME) doneAt = elapsed;
      writeFrame();
      renderer.render(scene, camera);
      // The first frame matches the page, so a quick fade-in is all it takes to hand over.
      if (doneAt < 0) canvas.style.opacity = String(clamp01(elapsed / .09));
      if (doneAt >= 0) {
        fade = clamp01((elapsed - doneAt - .06) / FADE_TIME);
        canvas.style.opacity = String(1 - fade);
        if (fade >= 1) {
          resolve();
          return;
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  cleanup();
}
