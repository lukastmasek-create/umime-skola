// 3D část Závodu proměn: trať z kostiček, profiloví avataři a jejich proměny
// (stejné tvary a stejný přechod jako v profilu: voxel-form + voxel-morph), brány s odpověďmi a kamera.
// Načítá se jen přes dynamický import z RaceGame, takže three.js stahuje jen ten, kdo závodí.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { getAvatar } from "@/lib/avatars";
import { prefersReducedMotion } from "@/lib/motion";
import { contactShadow, damp, disposeObject } from "@/lib/three-viewer";
import { getProfileAvatarForms, type FormKind } from "@/lib/voxel-forms";
import { compileVoxelForms, createVoxelForm, morphStyleForForm, type VoxelFormObject } from "@/components/voxel-form";
import { disposeVoxelMorphPool, glowTexture, prewarmVoxelMorph, reserveVoxelMorphs, startVoxelMorph, type VoxelMorph, type VoxelPose } from "@/components/voxel-morph";
import type { Question } from "./questions";
import { createRaceWalker, loadRaceAvatar, type RaceWalker } from "./race-avatar";
import { FORM_TEXT, TERRAIN_TEXT, T } from "./text";
import {
  BOOST_TIME, FORM_IDS, LANE_WIDTH, MORPH_PENALTY_TIME, SLOW_TIME, TERRAIN_FORM, WARN_DISTANCE,
  laneIndexAt, laneX, msToKmh, nextChange, rankRacers, targetSpeed, terrainAt,
  type FormId, type Rng, type Segment, type Terrain, type Track, makeRng,
} from "./track";

export type RacerConfig = {
  id: string;
  name: string;
  avatar: string;
  player: boolean;
  /** Jen soupeři: přesnost odpovědí (0–1), tempo (násobek rychlosti), předstih proměny v s, reakce v s. */
  skill?: { accuracy: number; pace: number; lead: number; reaction: number };
};

export type EngineConfig = {
  container: HTMLElement;
  track: Track;
  deck: Question[];
  racers: RacerConfig[];
  tempo: number;
  seed: number;
  signal?: AbortSignal;
};

export type HudRacer = { id: string; name: string; avatar: string; player: boolean; progress: number; finished: boolean };
export type HudState = {
  phase: "countdown" | "race" | "finish";
  countdown: number;
  time: number;
  speedKmh: number;
  form: FormId;
  terrain: Terrain;
  lane: number;
  place: number;
  progress: number;
  racers: HudRacer[];
  gate: number;
  upcoming: { terrain: Terrain; meters: number } | null;
  recommended: FormId;
  wrongForm: boolean;
  morphing: boolean;
  boost: boolean;
  slow: boolean;
};
export type GateEvent = { gate: number; chosen: number; correct: boolean; question: Question };
export type Standing = { id: string; name: string; avatar: string; player: boolean; time: number; finished: boolean };
export type FinishEvent = { time: number; place: number; standings: Standing[]; answers: GateEvent[]; transforms: number };
export type EngineCallbacks = {
  onHud: (hud: HudState) => void;
  onGate: (event: GateEvent) => void;
  onFinish: (event: FinishEvent) => void;
};
export type RaceEngine = {
  start: () => void;
  steer: (dir: -1 | 1) => void;
  setLane: (index: number) => void;
  transform: (form: FormId) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

const FIGURE_HEIGHT = 2.1;
const COUNTDOWN = 3;
const AFTER_FINISH = 2.6;
const HUD_INTERVAL = 0.1;
const VEHICLES = ["car", "boat", "plane"] as const;
const FORM_KIND: Record<(typeof VEHICLES)[number], FormKind> = { car: "car", boat: "ship", plane: "plane" };
const SHADOW_SIZE: Record<FormId, readonly [number, number]> = { walk: [.78, .68], car: [.95, 1.22], boat: [.8, 1.35], plane: [1.32, .94] };
const PANEL_COLORS = ["#ff7b6b", "#ffd24d", "#5aa8ff"];

const C = {
  grass: 0x69b85a, grass2: 0x5aa94d, dirt: 0xb98a58, dirtLight: 0xcb9f6c, dirtDark: 0xa27548,
  asphalt: 0x4b4f63, asphaltDark: 0x3f4355, curb: 0xc9ccd8, white: 0xf4f6ff, yellow: 0xffd24d,
  trunk: 0x7a4f30, leaf1: 0x4fb35f, leaf2: 0x3f9a50, leaf3: 0x6cc96f, pine: 0x2f7d4a,
  wood: 0x9a6a44, woodDark: 0x6a4228, woodLight: 0xb98656, rope: 0xc8a46a, metal: 0x6d7186,
  sand: 0xe6cf98, riverbed: 0x2f6d8f, reed: 0x5f9e3e, lily: 0x3e9e52, red: 0xff5a5a,
  rock1: 0xb07a55, rock2: 0x9a6646, rock3: 0xc48c62, rockCap: 0x7fb85a, floor: 0x5f7f52, cloud: 0xffffff,
  roof: 0xb5523b, roof2: 0x8a3d6a, window: 0x2c3e6b, door: 0x6a4228, lamp: 0xfff1b8, flower: [0xff7b9c, 0xffd24d, 0xffffff, 0xb48cff, 0xff8a3d],
  walls: [0xf4e3c3, 0xcfe6ff, 0xffd6c9, 0xd9f2cf, 0xf0d8ff],
} as const;

type Box = { x: number; y: number; z: number; sx: number; sy: number; sz: number; c: number };

/** Dávka kostek jednoho úseku: jedna InstancedMesh na úsek, barvy po kostkách s jemnou odchylkou. */
class VoxelBatch {
  boxes: Box[] = [];
  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: number) {
    this.boxes.push({ x, y, z, sx, sy, sz, c });
  }
  build(geometry: THREE.BoxGeometry, material: THREE.Material, shadows: boolean): THREE.InstancedMesh | null {
    if (!this.boxes.length) return null;
    const mesh = new THREE.InstancedMesh(geometry, material, this.boxes.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const color = new THREE.Color();
    this.boxes.forEach((b, i) => {
      m.compose(p.set(b.x, b.y, b.z), q, s.set(b.sx, b.sy, b.sz));
      mesh.setMatrixAt(i, m);
      const h = Math.sin(b.x * 12.99 + b.y * 78.23 + b.z * 37.72) * 43758.55;
      const jitter = 0.94 + (h - Math.floor(h)) * 0.12;
      mesh.setColorAt(i, color.setHex(b.c).multiplyScalar(jitter));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    return mesh;
  }
}

type Racer = {
  cfg: RacerConfig;
  d: number;
  x: number;
  y: number;
  lane: number;
  speed: number;
  form: FormId;
  morphLeft: number;
  boost: number;
  slow: number;
  nextGate: number;
  finished: number | null;
  transforms: number;
  root: THREE.Group;
  pivot: THREE.Group;
  shapes: Record<FormId, VoxelFormObject> & { walk: RaceWalker };
  /** Neutrální cílové pózy, připravené před startem závodu. */
  poses: Record<FormId, VoxelPose>;
  morph: VoxelMorph | null;
  formTime: number;
  stridePhase: number;
  strideStrength: number;
  shadow: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  tag: THREE.Sprite | null;
  ai: { pending: { form: FormId; at: number } | null; decided: number; lead: number } | null;
};

function fontFamily(variable: string, fallback: string) {
  const value = typeof document === "undefined" ? "" : getComputedStyle(document.body).getPropertyValue(variable).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function createRaceEngine(config: EngineConfig, callbacks: EngineCallbacks): Promise<RaceEngine> {
  const { container, track, deck } = config;
  const rng: Rng = makeRng(config.seed ^ 0x5eed);
  const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionOff = () => prefersReducedMotion(systemMotion);
  const bodyFont = fontFamily("--font-body", "system-ui, sans-serif");
  const displayFont = fontFamily("--font-display", "system-ui, sans-serif");
  if (typeof document !== "undefined" && document.fonts?.ready) await document.fonts.ready;
  config.signal?.throwIfAborted();

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.touchAction = "none";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", T.canvasLabel);
  container.appendChild(canvas);

  const disposables: { dispose: () => void }[] = [];
  const keep = <D extends { dispose: () => void }>(item: D): D => {
    disposables.push(item);
    return item;
  };

  const scene = new THREE.Scene();
  const FOG = new THREE.Color("#cfe9ff");
  scene.fog = new THREE.Fog(FOG, 70, 250);
  scene.background = FOG;
  const pmrem = keep(new THREE.PMREMGenerator(renderer));
  const envTarget = keep(pmrem.fromScene(new RoomEnvironment(), 0.04));
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.55;

  // Obloha: přechod od modré nahoře k mlze u obzoru, jede s kamerou.
  const skyMaterial = keep(new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { top: { value: new THREE.Color("#5ea9ff") }, bottom: { value: FOG.clone() } },
    vertexShader: "varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = clamp(normalize(vPos).y * 1.6 + 0.05, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, h), 1.0); }",
  }));
  const skyGeometry = keep(new THREE.SphereGeometry(380, 24, 12));
  const sky = new THREE.Mesh(skyGeometry, skyMaterial);
  sky.renderOrder = -1;
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x6a8a5a, 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 140;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 420);
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 68 : 60;
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const unitBox = keep(new THREE.BoxGeometry(1, 1, 1));
  const solid = keep(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }));
  const glowSolid = keep(new THREE.MeshBasicMaterial({ toneMapped: false }));
  const yieldFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const avatarAssets = config.racers.map((racer) => loadRaceAvatar(racer.avatar, config.signal));

  // Voda: vlnky ve vertex shaderu, světlejší hřebeny ve fragmentu.
  const waterUniforms = { uTime: { value: 0 } };
  const waterMaterial = keep(new THREE.MeshStandardMaterial({ color: 0x3d9be0, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.9 }));
  waterMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nvarying float vWave;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat wv = sin(position.x * 0.45 + uTime * 1.7) * 0.07 + sin(position.z * 0.55 - uTime * 1.2) * 0.06;\ntransformed.y += wv;\nvWave = wv;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vWave;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb += vec3(0.55, 0.7, 0.8) * max(vWave, 0.0) * 2.2;");
  };
  waterMaterial.customProgramCacheKey = () => "zavod-promen-water";

  // ---------- Texty na branách a cedulích ----------
  const drawPanel = (canvasEl: HTMLCanvasElement, letter: number, text: string, state: "idle" | "right" | "wrong" | "dim") => {
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;
    const w = canvasEl.width, h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    const bg = state === "right" ? "#3ddc97" : state === "wrong" ? "#ff5a5a" : state === "dim" ? "#4a4670" : PANEL_COLORS[letter];
    ctx.fillStyle = "#16132b";
    roundRect(ctx, 0, 0, w, h, 26);
    ctx.fill();
    ctx.fillStyle = bg;
    roundRect(ctx, 10, 10, w - 20, h - 20, 18);
    ctx.fill();
    ctx.font = `700 48px ${bodyFont}`;
    const maxWidth = w - 174;
    const lines = wrapLines(ctx, text, maxWidth);
    const lineHeight = 58;
    const fits = lines.length > 0 && lines.length * lineHeight <= h - 40 && lines.every((line) => ctx.measureText(line).width <= maxWidth);
    const badgeX = fits ? 76 : w / 2;
    const badgeSize = fits ? 100 : 150;
    ctx.fillStyle = "#16132b";
    roundRect(ctx, badgeX - badgeSize / 2, (h - badgeSize) / 2, badgeSize, badgeSize, 16);
    ctx.fill();
    ctx.fillStyle = "#f6f1e4";
    ctx.font = `700 ${fits ? 72 : 106}px ${displayFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state === "right" ? "✓" : T.letters[letter], badgeX, h / 2 + 4);
    // The full answer is already visible next to the lane letter in the HUD.
    if (!fits) return;
    ctx.fillStyle = state === "dim" ? "#f6f1e4" : "#16132b";
    ctx.font = `700 48px ${bodyFont}`;
    ctx.textAlign = "left";
    const top = h / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, i) => ctx.fillText(line, 148, top + i * lineHeight));
  };

  const textTexture = (canvasEl: HTMLCanvasElement) => {
    const texture = keep(new THREE.CanvasTexture(canvasEl));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
  };

  const makeSign = (title: string, subtitle: string, color: string) => {
    const el = document.createElement("canvas");
    el.width = 512;
    el.height = 320;
    const ctx = el.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#16132b";
      roundRect(ctx, 0, 0, 512, 320, 28);
      ctx.fill();
      ctx.fillStyle = color;
      roundRect(ctx, 12, 12, 488, 296, 20);
      ctx.fill();
      ctx.fillStyle = "#16132b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 86px ${displayFont}`;
      ctx.fillText(title, 256, 112);
      ctx.font = `700 54px ${bodyFont}`;
      ctx.fillText(subtitle, 256, 224);
    }
    return textTexture(el);
  };

  const makeTag = (name: string) => {
    const el = document.createElement("canvas");
    el.width = 256;
    el.height = 64;
    const ctx = el.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(22,19,43,0.82)";
      roundRect(ctx, 0, 0, 256, 64, 18);
      ctx.fill();
      ctx.fillStyle = "#f6f1e4";
      ctx.font = `700 38px ${bodyFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(name, 128, 34);
    }
    const material = keep(new THREE.SpriteMaterial({ map: textTexture(el), depthWrite: false, transparent: true, toneMapped: false }));
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.2, 0.55, 1);
    return sprite;
  };

  // ---------- Stavba trati ----------
  const world = new THREE.Group();
  scene.add(world);
  const releaseScene = () => {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    world.traverse((object) => {
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    disposeVoxelMorphPool(scene);
    for (const item of disposables) item.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
  const zOf = (d: number) => -d;

  const tree = (b: VoxelBatch, x: number, z: number, s: number, pine: boolean) => {
    b.add(x, s, z, 0.6 * s, 2 * s, 0.6 * s, C.trunk);
    if (pine) {
      for (let i = 0; i < 4; i++) b.add(x, s * (2 + i * 0.9), z, (2.8 - i * 0.65) * s, 0.9 * s, (2.8 - i * 0.65) * s, i % 2 ? C.pine : C.leaf2);
      return;
    }
    b.add(x, 2.6 * s, z, 2.6 * s, 1.6 * s, 2.6 * s, C.leaf1);
    b.add(x, 3.7 * s, z, 1.8 * s, 1.0 * s, 1.8 * s, C.leaf3);
    b.add(x + 0.3 * s, 4.4 * s, z - 0.2 * s, 1.0 * s, 0.6 * s, 1.0 * s, C.leaf2);
  };

  const house = (b: VoxelBatch, glow: VoxelBatch, x: number, z: number, side: number) => {
    const w = 5 + rng() * 2.5, dd = 5 + rng() * 2.5, h = 3.4 + rng() * 1.6;
    const wall = C.walls[Math.floor(rng() * C.walls.length)];
    const roof = rng() < 0.5 ? C.roof : C.roof2;
    b.add(x, h / 2, z, w, h, dd, wall);
    for (let i = 0; i < 4; i++) b.add(x, h + 0.35 + i * 0.7, z, w + 0.6, 0.7, Math.max(0.6, dd + 0.6 - i * (dd / 3.4)), roof);
    const face = x - side * (w / 2 + 0.03);
    b.add(face, 1.05, z, 0.08, 2.1, 1.1, C.door);
    for (const off of [-1.8, 1.8]) {
      if (rng() < 0.5) glow.add(face, h * 0.62, z + off, 0.08, 0.9, 0.9, C.lamp);
      else b.add(face, h * 0.62, z + off, 0.08, 0.9, 0.9, C.window);
    }
    b.add(x + 1.2, h + 2.2, z + 1, 0.7, 1.4, 0.7, C.roof);
  };

  const cloud = (b: VoxelBatch, x: number, y: number, z: number, s: number) => {
    b.add(x, y, z, 4 * s, 1.4 * s, 2.6 * s, C.cloud);
    b.add(x + 1.6 * s, y + 0.8 * s, z, 2.4 * s, 1.4 * s, 2.2 * s, C.cloud);
    b.add(x - 1.4 * s, y + 0.5 * s, z + 0.4 * s, 2 * s, 1.1 * s, 2 * s, C.cloud);
  };

  const buildGround = (b: VoxelBatch, glow: VoxelBatch, terrain: Terrain, d0: number, d1: number) => {
    const len = d1 - d0;
    const zc = zOf((d0 + d1) / 2);
    if (terrain === "path") {
      b.add(0, -0.5, zc, 10.4, 1, len, C.dirt);
      for (const side of [-1, 1]) b.add(side * 32.6, -0.5, zc, 54.8, 1, len, C.grass);
      for (let d = d0; d < d1; d += 2.2) {
        b.add((rng() - 0.5) * 9.4, 0.01, zOf(d + rng() * 2), 0.5 + rng() * 1.1, 0.05, 0.5 + rng() * 1.1, rng() < 0.5 ? C.dirtLight : C.dirtDark);
      }
      for (let d = d0 + 2; d < d1; d += 4) {
        for (const side of [-1, 1]) b.add(side * 5.75, 0.5, zOf(d), 0.24, 1.0, 0.24, C.woodDark);
      }
      for (const side of [-1, 1]) b.add(side * 5.75, 0.78, zc, 0.12, 0.14, len, C.woodLight);
      for (let d = d0; d < d1; d += 6.5) {
        for (const side of [-1, 1]) if (rng() < 0.85) tree(b, side * (8 + rng() * 32), zOf(d + rng() * 4), 0.8 + rng() * 0.6, rng() < 0.4);
      }
      for (let d = d0; d < d1; d += 1.6) {
        const side = rng() < 0.5 ? -1 : 1;
        b.add(side * (6.3 + rng() * 6), 0.12, zOf(d), 0.26, 0.26, 0.26, C.flower[Math.floor(rng() * C.flower.length)]);
      }
    } else if (terrain === "road") {
      b.add(0, -0.5, zc, 10.4, 1, len, C.asphalt);
      for (const side of [-1, 1]) {
        b.add(side * 5.7, -0.44, zc, 1, 1.12, len, C.curb);
        b.add(side * 33.1, -0.5, zc, 53.8, 1, len, C.grass2);
        b.add(side * 4.75, 0.012, zc, 0.22, 0.03, len, C.white);
      }
      for (let d = d0 + 1; d < d1 - 3; d += 7) {
        for (const lx of [-LANE_WIDTH / 2, LANE_WIDTH / 2]) b.add(lx, 0.012, zOf(d + 1.5), 0.2, 0.03, 3, C.white);
      }
      for (let d = d0 + 6; d < d1; d += 13) {
        b.add((rng() - 0.5) * 8, 0.006, zOf(d), 0.6 + rng() * 1.4, 0.02, 0.6 + rng(), C.asphaltDark);
      }
      let lampSide = 1;
      for (let d = d0 + 8; d < d1; d += 26) {
        const x = lampSide * 6.7;
        const z = zOf(d);
        b.add(x, 2, z, 0.25, 4, 0.25, C.metal);
        b.add(x - lampSide * 0.6, 4, z, 1.4, 0.18, 0.25, C.metal);
        glow.add(x - lampSide * 1.15, 3.86, z, 0.55, 0.2, 0.5, C.lamp);
        lampSide = -lampSide;
      }
      for (let d = d0 + 4; d < d1; d += 21) {
        for (const side of [-1, 1]) {
          if (rng() < 0.7) house(b, glow, side * (14 + rng() * 16), zOf(d + rng() * 6), side);
          else tree(b, side * (9 + rng() * 25), zOf(d + rng() * 8), 0.9 + rng() * 0.5, rng() < 0.5);
        }
      }
    } else if (terrain === "water") {
      const geometry = keep(new THREE.PlaneGeometry(28.4, len, 18, Math.max(2, Math.ceil(len / 2.5))));
      geometry.rotateX(-Math.PI / 2);
      const water = new THREE.Mesh(geometry, waterMaterial);
      water.position.set(0, -0.28, zc);
      water.receiveShadow = true;
      world.add(water);
      b.add(0, -3.5, zc, 28.4, 1, len, C.riverbed);
      for (const side of [-1, 1]) {
        b.add(side * 37.2, -0.25, zc, 46, 1, len, C.grass);
        b.add(side * 14.6, -0.55, zc, 1.6, 1, len, C.sand);
      }
      for (let d = d0; d < d1; d += 1.3) {
        for (const side of [-1, 1]) {
          if (rng() < 0.6) {
            const h = 0.8 + rng() * 0.9;
            b.add(side * (13.4 + rng() * 1.2), -0.25 + h / 2, zOf(d), 0.14, h, 0.14, C.reed);
          }
        }
      }
      for (let d = d0 + 4; d < d1; d += 3.4) {
        const side = rng() < 0.5 ? -1 : 1;
        b.add(side * (7.5 + rng() * 5), -0.2, zOf(d), 0.9 + rng() * 0.5, 0.05, 0.9 + rng() * 0.5, C.lily);
      }
      for (let d = d0 + 10; d < d1 - 5; d += 18) {
        for (const lx of [-LANE_WIDTH / 2, LANE_WIDTH / 2]) {
          b.add(lx, -0.1, zOf(d), 0.5, 0.5, 0.5, C.red);
          b.add(lx, 0.3, zOf(d), 0.38, 0.3, 0.38, C.white);
        }
      }
      for (let d = d0; d < d1; d += 7) {
        for (const side of [-1, 1]) if (rng() < 0.8) tree(b, side * (17 + rng() * 26), zOf(d + rng() * 4), 0.8 + rng() * 0.7, rng() < 0.5);
      }
    } else {
      // Rokle: vratký most přes celou šířku, skalní sloupy po stranách, mraky nad i pod mostem.
      let plank = 0;
      for (let d = d0 + 0.4; d < d1; d += 1.1) b.add(0, -0.1, zOf(d), 10.6, 0.16, 0.86, plank++ % 2 ? C.wood : C.woodLight);
      for (const side of [-1, 1]) {
        b.add(side * 4.6, -0.36, zc, 0.3, 0.3, len, C.woodDark);
        b.add(side * 5.4, 1.05, zc, 0.1, 0.1, len, C.rope);
        for (let d = d0 + 1; d < d1; d += 5.5) b.add(side * 5.4, 0.45, zOf(d), 0.2, 1.2, 0.2, C.woodDark);
      }
      for (let d = d0; d < d1; d += 4) {
        for (const side of [-1, 1]) {
          for (let k = 0; k < 7; k++) {
            const x = side * (18 + k * 4.5 + rng() * 1.2);
            const topY = -3 + k * 1.5 + rng() * 3;
            const bottom = -72;
            const mid = topY - 6 - rng() * 6;
            b.add(x, (mid + bottom) / 2, zOf(d), 4.5, mid - bottom, 4.1, rng() < 0.5 ? C.rock2 : C.rock1);
            b.add(x, (topY + mid) / 2, zOf(d), 4.5, topY - mid, 4.1, rng() < 0.5 ? C.rock3 : C.rock1);
            b.add(x, topY + 0.2, zOf(d), 4.5, 0.4, 4.1, C.rockCap);
          }
        }
      }
      b.add(0, -72.5, zc, 150, 1, len, C.floor);
      b.add(0, -71.9, zc, 9, 0.2, len, 0x4aa3e0);
      for (let d = d0 + 6; d < d1; d += 14) {
        const below = rng() < 0.5;
        const side = rng() < 0.5 ? -1 : 1;
        cloud(b, below ? (rng() - 0.5) * 30 : side * (9 + rng() * 10), below ? -8 - rng() * 22 : 3 + rng() * 9, zOf(d + rng() * 6), 0.9 + rng() * 0.9);
      }
    }
  };

  // Útes na okraji rokle: pevný blok pod okrajem sousedního úseku, aby země neskončila tenkou deskou.
  const cliffEdge = (b: VoxelBatch, d: number, towards: 1 | -1) => {
    b.add(0, -36.5, zOf(d - towards * 2), 130, 72, 4, C.rock2);
  };

  const addSign = (b: VoxelBatch, at: number, terrain: Terrain) => {
    const form = TERRAIN_FORM[terrain];
    const texture = makeSign(TERRAIN_TEXT[terrain].sign, `${FORM_TEXT[form].name} · ${FORM_TEXT[form].key}`, terrain === "water" ? "#5aa8ff" : terrain === "sky" ? "#b48cff" : terrain === "road" ? "#ffd24d" : "#7ee0b0");
    const material = keep(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    const plane = keep(new THREE.PlaneGeometry(4, 2.5));
    const z = zOf(at);
    const ground = terrainAt(track, at);
    const base = ground === "sky" ? -12 : ground === "water" ? -1 : 0;
    for (const side of [-1, 1]) {
      const x = side * 7.6;
      b.add(x, (base + 4.4) / 2, z, 0.3, 4.4 - base, 0.3, C.woodDark);
      const mesh = new THREE.Mesh(plane, material);
      mesh.position.set(x, 4.6, z + 0.2);
      mesh.rotation.y = side * -0.25;
      world.add(mesh);
    }
  };

  // Brány: dva sloupy, trám a tři tabule s odpověďmi; po průjezdu se tabule přebarví.
  type GateObject = { canvases: HTMLCanvasElement[]; textures: THREE.CanvasTexture[]; curtains: THREE.MeshBasicMaterial[] };
  const gateObjects: GateObject[] = [];
  const panelGeometry = keep(new THREE.PlaneGeometry(3.05, 1.72));
  const curtainGeometry = keep(new THREE.PlaneGeometry(3.0, 3.3));
  const buildGate = (b: VoxelBatch, index: number, at: number) => {
    const z = zOf(at);
    const ground = terrainAt(track, at);
    const base = ground === "sky" ? -14 : ground === "water" ? -1.5 : 0;
    for (const side of [-1, 1]) {
      b.add(side * 5.6, (base + 6.3) / 2, z, 0.6, 6.3 - base, 0.6, C.metal);
      b.add(side * 5.6, 6.45, z, 0.9, 0.3, 0.9, C.yellow);
    }
    b.add(0, 6.0, z, 11.8, 0.55, 0.55, C.metal);
    const question = deck[index];
    const gate: GateObject = { canvases: [], textures: [], curtains: [] };
    for (let i = 0; i < 3; i++) {
      const el = document.createElement("canvas");
      el.width = 512;
      el.height = 288;
      drawPanel(el, i, question?.options[i] ?? "", "idle");
      const texture = textTexture(el);
      const material = keep(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, side: THREE.DoubleSide }));
      const panel = new THREE.Mesh(panelGeometry, material);
      panel.position.set(laneX(i), 4.75, z + 0.32);
      world.add(panel);
      const curtain = keep(new THREE.MeshBasicMaterial({
        color: PANEL_COLORS[i], transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      }));
      const curtainMesh = new THREE.Mesh(curtainGeometry, curtain);
      curtainMesh.position.set(laneX(i), ground === "sky" ? 2.2 : 1.7, z);
      world.add(curtainMesh);
      gate.canvases.push(el);
      gate.textures.push(texture);
      gate.curtains.push(curtain);
    }
    gateObjects[index] = gate;
  };

  const startFinish = (b: VoxelBatch, at: number, label: string) => {
    const z = zOf(at);
    const ground = terrainAt(track, Math.max(0, Math.min(track.length - 0.1, at)));
    const y = ground === "water" ? -0.2 : ground === "sky" ? 0.02 : 0.02;
    for (let i = 0; i < 13; i++) for (let k = 0; k < 2; k++) b.add(-4.8 + i * 0.8, y, z + k * 0.8 - 0.4, 0.8, 0.04, 0.8, (i + k) % 2 ? C.white : 0x211c33);
    const base = ground === "sky" ? -14 : ground === "water" ? -1.5 : 0;
    for (const side of [-1, 1]) b.add(side * 5.9, (base + 7.2) / 2, z, 0.7, 7.2 - base, 0.7, C.red);
    b.add(0, 7.2, z, 12.5, 1.4, 0.7, C.red);
    const el = document.createElement("canvas");
    el.width = 1024;
    el.height = 128;
    const ctx = el.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ff5a5a";
      ctx.fillRect(0, 0, 1024, 128);
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 92px ${displayFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 512, 68);
    }
    const material = keep(new THREE.MeshBasicMaterial({ map: textTexture(el), toneMapped: false, side: THREE.DoubleSide }));
    const geometry = keep(new THREE.PlaneGeometry(12, 1.5));
    const banner = new THREE.Mesh(geometry, material);
    banner.position.set(0, 7.2, z + 0.4);
    world.add(banner);
  };

  const segments: Segment[] = track.segments;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const b = new VoxelBatch();
    const glow = new VoxelBatch();
    const d0 = i === 0 ? s.start - 60 : s.start;
    const d1 = i === segments.length - 1 ? s.end + 140 : s.end;
    buildGround(b, glow, s.terrain, d0, d1);
    if (s.terrain === "sky") {
      if (i > 0) cliffEdge(b, s.start, 1);
      if (i < segments.length - 1) cliffEdge(b, s.end, -1);
    }
    if (i > 0) addSign(b, Math.max(segments[i - 1].start + 8, s.start - WARN_DISTANCE + 6), s.terrain);
    for (const gate of track.gates) if (gate.at >= s.start && gate.at < s.end) buildGate(b, gate.index, gate.at);
    if (i === 0) startFinish(b, 2, "START");
    if (i === segments.length - 1) startFinish(b, track.length, "CÍL");
    for (let d = d0; d < d1; d += 40) cloud(b, (rng() - 0.5) * 220, 38 + rng() * 30, zOf(d + rng() * 30), 2.5 + rng() * 2);
    const mesh = b.build(unitBox, solid, true);
    if (mesh) world.add(mesh);
    const glowMesh = glow.build(unitBox, glowSolid, false);
    if (glowMesh) world.add(glowMesh);
    if (i % 2 === 1) await yieldFrame();
  }

  // ---------- Závodníci ----------
  const avatars = await Promise.all(avatarAssets);
  if (config.signal?.aborted) {
    for (const avatar of avatars) if (avatar) disposeObject(avatar.scene);
    releaseScene();
    config.signal.throwIfAborted();
  }
  const racers: Racer[] = [];
  const startLanes = config.racers.length <= 3 ? [0, 1, 2] : [1, 0, 2, 1];
  for (let i = 0; i < config.racers.length; i++) {
    const cfg = config.racers[i];
    const root = new THREE.Group();
    const pivot = new THREE.Group();
    pivot.rotation.y = Math.PI;
    root.add(pivot);
    world.add(root);
    const avatar = getAvatar(cfg.avatar);
    const figure = createRaceWalker(avatar, avatars[i], pivot, FIGURE_HEIGHT);
    const pose = figure.restPose;
    const vehiclePose = { ...pose, size: FIGURE_HEIGHT, center: new THREE.Vector3(0, pose.center.y, 0) };
    const forms = getProfileAvatarForms(avatar.id);
    const shapes = { walk: figure } as Racer["shapes"];
    const poses = { walk: pose } as Record<FormId, VoxelPose>;
    for (const form of VEHICLES) {
      const kind = FORM_KIND[form];
      const spec = forms.find((entry) => entry.kind === kind) ?? { kind };
      const shape = createVoxelForm(spec, vehiclePose, pivot, { detailed: true, lights: false });
      shape.group.rotation.y = -Math.PI / 2;
      shape.animate(0, 0);
      poses[form] = shape.capture();
      shape.group.visible = false;
      shapes[form] = shape;
    }
    // The full-resolution meshes draw once. The soft contact decal carries the racer shadow.
    pivot.traverse((part) => { part.castShadow = false; });
    const shadow = contactShadow(1, .32) as Racer["shadow"];
    keep(shadow.geometry);
    keep(shadow.material);
    if (shadow.material.map) keep(shadow.material.map);
    shadow.material.fog = true;
    const [shadowX, shadowY] = SHADOW_SIZE.walk;
    shadow.scale.set(shadowX, shadowY, 1);
    world.add(shadow);
    const lane = startLanes[i % startLanes.length];
    // Startovní rošt: hráč vpředu uprostřed, soupeři kousek za sebou.
    const d = cfg.player ? 0 : -2.6 * (i % 2 ? 1 : 0.5) - (i > 2 ? 2.4 : 0);
    const x = laneX(lane);
    root.position.set(x, 0, zOf(d));
    let tag: THREE.Sprite | null = null;
    if (!cfg.player) {
      tag = makeTag(cfg.name);
      tag.position.set(0, FIGURE_HEIGHT + 1.1, 0);
      root.add(tag);
    }
    racers.push({
      cfg, d, x, y: 0, lane, speed: 0, form: "walk", morphLeft: 0, boost: 0, slow: 0, nextGate: 0, finished: null, transforms: 0,
      root, pivot, shapes, poses, morph: null, formTime: 0, stridePhase: 0, strideStrength: 0, shadow, tag,
      ai: cfg.player ? null : { pending: null, decided: -1, lead: cfg.skill?.lead ?? 0.6 },
    });
    await yieldFrame();
  }
  const player = racers.find((r) => r.cfg.player) ?? racers[0];

  // Turbo: měkká záře za hráčem.
  const boostMaterial = keep(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffd24d, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const boostSprite = new THREE.Sprite(boostMaterial);
  boostSprite.scale.set(3.2, 2.2, 1);
  boostSprite.position.set(0, 0.9, 1.7);
  player.root.add(boostSprite);

  // Výbuch kostiček u brány (správně: zlaté a mátové, špatně: šedé).
  const BURST = 180;
  const burstMesh = new THREE.InstancedMesh(unitBox, keep(new THREE.MeshBasicMaterial({ toneMapped: false })), BURST);
  burstMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  burstMesh.frustumCulled = false;
  // Barva instancí hned od začátku, aby se shader při prvním výbuchu nepřekládal.
  burstMesh.setColorAt(0, new THREE.Color(0xffffff));
  burstMesh.count = 0;
  world.add(burstMesh);
  type Bit = { p: THREE.Vector3; v: THREE.Vector3; age: number; life: number; size: number; color: THREE.Color; spin: number };
  const bits: Bit[] = [];
  const burst = (at: THREE.Vector3, colors: number[], count: number) => {
    if (motionOff()) return;
    for (let i = 0; i < count && bits.length < BURST; i++) {
      const a = rng() * Math.PI * 2;
      const up = 3 + rng() * 6;
      bits.push({
        p: at.clone().add(new THREE.Vector3((rng() - 0.5) * 2, rng() * 1.5, (rng() - 0.5) * 1.5)),
        v: new THREE.Vector3(Math.cos(a) * (2 + rng() * 4), up, Math.sin(a) * (2 + rng() * 4) - 4),
        age: 0, life: 0.7 + rng() * 0.6, size: 0.12 + rng() * 0.18,
        color: new THREE.Color(colors[Math.floor(rng() * colors.length)]), spin: rng() * 10,
      });
    }
  };
  const bitMatrix = new THREE.Matrix4();
  const bitQuat = new THREE.Quaternion();
  const bitEuler = new THREE.Euler();
  const bitScale = new THREE.Vector3();
  const updateBits = (dt: number) => {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.age += dt;
      if (b.age >= b.life) {
        bits.splice(i, 1);
        continue;
      }
      b.v.y -= 14 * dt;
      b.p.addScaledVector(b.v, dt);
    }
    bits.forEach((b, i) => {
      const k = 1 - b.age / b.life;
      bitEuler.set(b.spin * b.age, b.spin * b.age * 0.7, 0);
      bitMatrix.compose(b.p, bitQuat.setFromEuler(bitEuler), bitScale.setScalar(b.size * (0.4 + k * 0.6)));
      burstMesh.setMatrixAt(i, bitMatrix);
      burstMesh.setColorAt(i, b.color);
    });
    burstMesh.count = bits.length;
    burstMesh.instanceMatrix.needsUpdate = true;
    if (burstMesh.instanceColor) burstMesh.instanceColor.needsUpdate = true;
  };

  // ---------- Proměny ----------
  const resetStride = (r: Racer) => {
    const walk = r.shapes.walk;
    walk.group.position.y = 0;
    walk.group.rotation.z = 0;
    walk.setStride?.(0);
    r.stridePhase = 0;
    r.strideStrength = 0;
  };

  const transform = (r: Racer, form: FormId) => {
    if (r.form === form) return;
    const animated = !motionOff();
    const inFlight = animated ? r.morph?.capture() : null;
    if (r.morph) {
      r.morph.finish();
      r.morph = null;
    }
    const leaving = r.shapes[r.form];
    const before = animated ? inFlight ?? leaving.capture() : null;
    leaving.group.visible = false;
    const next = r.shapes[form];
    next.group.visible = true;
    if (form === "walk") resetStride(r);
    next.animate(0, 0);
    r.form = form;
    r.formTime = 0;
    r.morphLeft = MORPH_PENALTY_TIME;
    r.transforms++;
    if (before) {
      r.morph = startVoxelMorph(r.pivot, next.group, r.poses[form], before, {
        style: form === "walk" ? "cascade" : morphStyleForForm({ kind: FORM_KIND[form] }),
        duration: MORPH_PENALTY_TIME,
        castShadow: false,
        dissolve: { source: inFlight ? null : leaving.group },
      });
    }
  };

  // Zahřátí shaderů: všechny tvary a jedna proměna se zkompilují ještě pod načítací obrazovkou,
  // aby první proměna v závodě necukla.
  for (const r of racers) for (const id of FORM_IDS) r.shapes[id].group.visible = true;
  reserveVoxelMorphs(player.pivot, racers.length);
  camera.position.set(0, 6, 28);
  camera.lookAt(0, 1, 0);
  await compileVoxelForms(renderer, scene, camera, { lights: false }).catch(() => {});
  const upload = new THREE.WebGLRenderTarget(1, 1);
  try {
    // A hidden draw also uploads the meshes and textures before a player can switch forms.
    renderer.setRenderTarget(upload);
    prewarmVoxelMorph({ renderer, scene, camera }, player.pivot);
  } finally {
    renderer.setRenderTarget(null);
    upload.dispose();
    for (const r of racers) for (const id of FORM_IDS) r.shapes[id].group.visible = id === "walk";
  }

  // ---------- Simulace ----------
  type Phase = "ready" | "countdown" | "race" | "finish" | "done";
  let phase: Phase = "ready";
  let clockTime = 0;
  let countdown = COUNTDOWN;
  let raceTime = 0;
  let finishTimer = 0;
  let hudTimer = 0;
  let shake = 0;
  let paused = false;
  let disposed = false;
  const answers: GateEvent[] = [];
  const camPos = new THREE.Vector3(0, 5, 12);
  const camLook = new THREE.Vector3(0, 1.2, -8);
  const tmp = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  const panelState = (gateIndex: number, chosen: number) => {
    const gate = gateObjects[gateIndex];
    const question = deck[gateIndex];
    if (!gate || !question) return;
    for (let i = 0; i < 3; i++) {
      const state = i === question.correct ? "right" : i === chosen ? "wrong" : "dim";
      drawPanel(gate.canvases[i], i, question.options[i], state);
      gate.textures[i].needsUpdate = true;
      gate.curtains[i].opacity = state === "right" ? 0.32 : 0.05;
      gate.curtains[i].color.set(state === "right" ? "#3ddc97" : state === "wrong" ? "#ff5a5a" : "#4a4670");
    }
  };

  const crossGate = (r: Racer) => {
    const gate = track.gates[r.nextGate];
    const question = deck[gate.index];
    r.nextGate++;
    if (!question) return;
    const chosen = laneIndexAt(r.x);
    const correct = chosen === question.correct;
    if (correct) {
      r.boost = BOOST_TIME;
      r.slow = 0;
    } else {
      r.slow = SLOW_TIME;
      r.boost = 0;
    }
    if (r === player) {
      const event: GateEvent = { gate: gate.index, chosen, correct, question };
      answers.push(event);
      panelState(gate.index, chosen);
      burst(tmp.set(r.x, r.y + 1.6, zOf(gate.at)), correct ? [0xffd24d, 0x3ddc97, 0xffffff, 0x5aa8ff] : [0x8a86a8, 0xff5a5a], correct ? 70 : 26);
      if (!correct) shake = 0.35;
      callbacks.onGate(event);
    }
  };

  const updateAi = (r: Racer) => {
    const ai = r.ai;
    const skill = r.cfg.skill;
    if (!ai || !skill || r.finished !== null) return;
    const terrain = terrainAt(track, r.d);
    const change = nextChange(track, r.d);
    let wanted = TERRAIN_FORM[terrain];
    if (change && change.at - r.d < ai.lead * Math.max(r.speed, 6)) wanted = TERRAIN_FORM[change.terrain];
    if (wanted !== r.form && !ai.pending) {
      const mistake = rng() < 0.08;
      const others = FORM_IDS.filter((f) => f !== wanted && f !== r.form);
      ai.pending = { form: mistake && others.length ? others[Math.floor(rng() * others.length)] : wanted, at: clockTime + skill.reaction * (0.6 + rng() * 0.8) };
    }
    if (ai.pending && clockTime >= ai.pending.at) {
      transform(r, ai.pending.form);
      ai.pending = null;
      ai.lead = Math.max(0, skill.lead + (rng() - 0.5) * 0.8);
    }
    const gate = track.gates[r.nextGate];
    if (gate && ai.decided !== r.nextGate && gate.at - r.d < 38 + skill.reaction * 20) {
      ai.decided = r.nextGate;
      const question = deck[gate.index];
      if (question) {
        const right = rng() < skill.accuracy;
        const wrongLanes = [0, 1, 2].filter((l) => l !== question.correct);
        r.lane = right ? question.correct : wrongLanes[Math.floor(rng() * wrongLanes.length)];
      }
    }
  };

  const groundY = (r: Racer, terrain: Terrain) => {
    if (terrain === "sky") return r.form === "plane" ? 2.5 : 0;
    if (terrain === "water") return r.form === "boat" ? -0.18 : -0.78;
    return 0;
  };

  const step = (dt: number) => {
    const still = motionOff();
    clockTime += dt;
    waterUniforms.uTime.value = clockTime;
    if (phase === "countdown") {
      countdown -= dt;
      if (countdown <= 0) phase = "race";
    }
    const racing = phase === "race" || phase === "finish";
    if (racing) raceTime += dt;

    for (const r of racers) {
      const terrain = terrainAt(track, Math.max(0, r.d));
      if (racing) {
        if (r.ai) updateAi(r);
        r.boost = Math.max(0, r.boost - dt);
        r.slow = Math.max(0, r.slow - dt);
        r.morphLeft = Math.max(0, r.morphLeft - dt);
        let target = targetSpeed({ form: r.form, terrain, tempo: config.tempo, boost: r.boost > 0, slow: r.slow > 0, morphing: r.morphLeft > 0 });
        if (r.ai && r.cfg.skill) {
          const gap = r.d - player.d;
          const band = player.finished !== null ? 1 : gap > 45 ? 0.9 : gap < -45 ? 1.08 : 1;
          target *= r.cfg.skill.pace * band;
        }
        if (r.finished !== null) target = Math.min(target, 5);
        if (r.d > track.length + 90) target = 0;
        r.speed += (target - r.speed) * Math.min(1, dt * (target > r.speed ? 2.2 : 3.5));
        const before = r.d;
        r.d += r.speed * dt;
        while (r.nextGate < track.gates.length && before < track.gates[r.nextGate].at && r.d >= track.gates[r.nextGate].at) crossGate(r);
        if (r.finished === null && r.d >= track.length) r.finished = raceTime;
      }
      // Pohyb napříč tratí, výška podle terénu a tvaru, natočení do zatáčky.
      const tx = laneX(r.lane);
      r.x += (tx - r.x) * Math.min(1, dt * 7);
      const ty = groundY(r, terrain);
      r.y += (ty - r.y) * Math.min(1, dt * 4);
      const wrong = TERRAIN_FORM[terrain] !== r.form;
      const jolt = racing && wrong && r.speed > 0.5 ? Math.sin(clockTime * 22 + r.d) * 0.05 : 0;
      r.root.position.set(r.x, r.y + jolt, zOf(r.d));
      const lean = THREE.MathUtils.clamp(tx - r.x, -1.5, 1.5);
      r.root.rotation.y = -lean * 0.12;
      r.root.rotation.z = -lean * (r.form === "plane" ? 0.22 : r.form === "walk" ? 0.03 : 0.06);
      const [shadowX, shadowY] = SHADOW_SIZE[r.form];
      r.shadow.visible = terrain !== "water";
      r.shadow.position.set(r.x, .04, zOf(r.d));
      r.shadow.scale.x = still ? shadowX : damp(r.shadow.scale.x, shadowX, 9, dt);
      r.shadow.scale.y = still ? shadowY : damp(r.shadow.scale.y, shadowY, 9, dt);
      r.shadow.material.opacity = .32 / (1 + Math.max(0, r.y) * .55);

      if (r.morph) {
        // Hold both silhouettes in their captured pose until their cube handoff finishes.
        if (still || !r.morph.update(dt)) {
          r.morph.finish();
          r.morph = null;
        }
      } else if (!still) {
        if (r.form === "walk") {
          const figure = r.shapes.walk;
          r.stridePhase += r.speed * dt * 1.8;
          r.strideStrength = damp(r.strideStrength, Math.min(1, r.speed / 8), 10, dt);
          const swing = Math.sin(r.stridePhase) * r.strideStrength;
          figure.group.position.y = Math.abs(swing) * .13;
          figure.group.rotation.z = swing * .06;
          figure.setStride?.(swing);
        }
        r.shapes[r.form].animate(r.formTime += dt, dt);
      } else if (r.form === "walk") {
        resetStride(r);
      }
    }

    updateBits(dt);
    boostMaterial.opacity += ((player.boost > 0 ? 0.75 : 0) - boostMaterial.opacity) * Math.min(1, dt * 6);
    shake = Math.max(0, shake - dt);

    // Kamera: odpočet krouží kolem hráče zepředu dozadu, v závodě jede za ním, v cíli se pomalu otáčí.
    const p = player.root.position;
    const portrait = camera.aspect < 0.8;
    const back = portrait ? 12.5 : 10;
    const height = portrait ? 5.6 : 4.4;
    if (phase === "ready" || phase === "countdown") {
      const k = phase === "ready" ? 0 : Math.min(1, 1 - countdown / COUNTDOWN);
      const a = Math.PI * (1 - k * k * (3 - 2 * k));
      tmp.set(p.x + Math.sin(a) * back, p.y + height - 1.2 + k * 1.2, p.z + Math.cos(a) * back);
      tmpLook.set(p.x, p.y + 1.3, p.z - k * 12);
      camPos.copy(tmp);
      camLook.copy(tmpLook);
    } else if (phase === "race") {
      tmp.set(p.x * 0.6, p.y * 0.55 + height, p.z + back);
      tmpLook.set(p.x * 0.8, p.y * 0.6 + 1.3, p.z - 14);
      const k = 1 - Math.exp(-dt * 5);
      camPos.lerp(tmp, k);
      camLook.lerp(tmpLook, k);
    } else {
      const a = finishTimer * 0.45;
      tmp.set(p.x + Math.sin(a) * 9, p.y + 3.6, p.z + Math.cos(a) * 9);
      tmpLook.set(p.x, p.y + 1.2, p.z);
      const k = 1 - Math.exp(-dt * 2.5);
      camPos.lerp(tmp, k);
      camLook.lerp(tmpLook, k);
    }
    camera.position.copy(camPos);
    if (shake > 0 && !still) camera.position.add(tmp.set((Math.random() - 0.5) * shake * 0.6, (Math.random() - 0.5) * shake * 0.4, 0));
    camera.lookAt(camLook);
    const fov = (camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 68 : 60) + (player.boost > 0 ? 5 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov += (fov - camera.fov) * Math.min(1, dt * 4);
      camera.updateProjectionMatrix();
    }
    sky.position.copy(camera.position);
    sun.position.set(p.x - 22, p.y + 46, p.z + 18);
    sun.target.position.set(p.x, p.y, p.z - 6);

    if (phase === "race" && player.finished !== null) {
      phase = "finish";
      finishTimer = 0;
    }
    if (phase === "finish") {
      finishTimer += dt;
      if (finishTimer >= AFTER_FINISH) {
        phase = "done";
        finishRace();
      }
    }
    hudTimer -= dt;
    if (hudTimer <= 0 && phase !== "done") {
      hudTimer = HUD_INTERVAL;
      callbacks.onHud(hud());
    }
  };

  const hud = (): HudState => {
    const terrain = terrainAt(track, Math.max(0, player.d));
    const change = nextChange(track, player.d);
    const upcoming = change && change.at - player.d <= WARN_DISTANCE ? { terrain: change.terrain, meters: Math.max(0, Math.round(change.at - player.d)) } : null;
    const ranked = rankRacers(racers.map((r) => ({ id: r.cfg.id, d: r.d, finished: r.finished })));
    return {
      phase: phase === "ready" || phase === "countdown" ? "countdown" : phase === "race" ? "race" : "finish",
      countdown: Math.max(0, countdown),
      time: raceTime,
      speedKmh: Math.round(msToKmh(Math.max(0, player.speed))),
      form: player.form,
      terrain,
      lane: player.lane,
      place: ranked.findIndex((r) => r.id === player.cfg.id) + 1,
      progress: Math.min(1, Math.max(0, player.d / track.length)),
      racers: racers.map((r) => ({
        id: r.cfg.id, name: r.cfg.name, avatar: r.cfg.avatar, player: r.cfg.player,
        progress: Math.min(1, Math.max(0, r.d / track.length)), finished: r.finished !== null,
      })),
      gate: player.nextGate < track.gates.length ? track.gates[player.nextGate].index : -1,
      upcoming,
      recommended: upcoming ? TERRAIN_FORM[upcoming.terrain] : TERRAIN_FORM[terrain],
      wrongForm: TERRAIN_FORM[terrain] !== player.form,
      morphing: player.morphLeft > 0,
      boost: player.boost > 0,
      slow: player.slow > 0,
    };
  };

  const finishRace = () => {
    // Kdo ještě nedojel, dostane odhad času podle zbývající dráhy a průměrné rychlosti správného tvaru.
    const standings: Standing[] = racers.map((r) => {
      if (r.finished !== null) return { id: r.cfg.id, name: r.cfg.name, avatar: r.cfg.avatar, player: r.cfg.player, time: r.finished, finished: true };
      const remaining = Math.max(0, track.length - r.d);
      const pace = Math.max(6, r.speed, (r.d / Math.max(raceTime, 1)));
      return { id: r.cfg.id, name: r.cfg.name, avatar: r.cfg.avatar, player: r.cfg.player, time: raceTime + remaining / pace, finished: false };
    }).sort((a, b) => a.time - b.time);
    callbacks.onFinish({
      time: player.finished ?? raceTime,
      place: standings.findIndex((s) => s.player) + 1,
      standings,
      answers: [...answers],
      transforms: player.transforms,
    });
  };

  const clock = new THREE.Clock();
  const loop = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!paused) step(dt);
    renderer.render(scene, camera);
  };
  step(0);
  renderer.render(scene, camera);
  renderer.setAnimationLoop(loop);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    paused = true;
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  return {
    start() {
      if (phase !== "ready") return;
      phase = "countdown";
      countdown = COUNTDOWN;
    },
    steer(dir) {
      if (phase !== "race" && phase !== "countdown") return;
      player.lane = Math.max(0, Math.min(2, player.lane + dir));
    },
    setLane(index) {
      if (phase !== "race" && phase !== "countdown") return;
      player.lane = Math.max(0, Math.min(2, Math.round(index)));
    },
    transform(form) {
      if (phase !== "race" && phase !== "countdown") return;
      transform(player, form);
      callbacks.onHud(hud());
    },
    setPaused(next) {
      if (disposed) return;
      paused = next;
      clock.getDelta();
      renderer.setAnimationLoop(next ? null : loop);
      if (next) renderer.render(scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onContextLost);
      for (const r of racers) {
        r.morph?.finish();
        for (const id of FORM_IDS) r.shapes[id].dispose();
      }
      releaseScene();
    },
  };
}

