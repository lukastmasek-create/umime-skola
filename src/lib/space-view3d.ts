import * as THREE from "three";
import { CONFETTI_COLORS } from "./game-fx";
import { prefersReducedMotion } from "./motion";
import { COINS_FOR_PRIZE, GAME_HEIGHT, GAME_WIDTH, GROUND_Y, LANDING_Y, PLATFORMS, type PickupKind, type SpaceEngine, type SpaceView } from "./space-engine";
import {
  LANE_COLORS, WORLD, buildAliens, buildBlock, buildCloud, buildCoin, buildDecor, buildGround, buildHero, buildHills, buildIsland, buildMothership, buildPickups, buildSun,
  type VoxelModel,
} from "./space-voxels";
import { damp, disposeObject, easeOutBack, watchActivity } from "./three-viewer";

// 3D pohled Obrany galaxie: barevná plošinovka z kostek. Pravidla zůstávají v SpaceEngine (deska 640 × 420),
// tady se jen kreslí: x desky je vodorovně, y svisle a hrdina běhá po zemi v rovině z = 0.
// Rychlost: žádná světla ani stíny (jsou zapečené v barvách), všechny malé kostky (střely, jiskry, stopy)
// jdou jedním instancovaným voláním a obraz se kreslí v nízkém rozlišení s ostrými pixely. Texty odpovědí jsou HTML.

const UNIT = 20; // herních bodů na jednotku světa
const CUBES = 1500;
const PARTICLES = 900;
type Biome = { top: string; low: string; far: string; near: string; grass: string; dirt: string };
// Každá otázka má vlastní veselou krajinu; pořadí se v každém kole posune.
const BIOMES: Biome[] = [
  { top: "#2f9dff", low: "#d9f6ff", far: "#8fe6cf", near: "#4fd17c", grass: "#5fe04a", dirt: "#ec9a52" },
  { top: "#ff7cc4", low: "#ffeaf6", far: "#ffc0e6", near: "#c79bff", grass: "#ff7fbd", dirt: "#b777ea" },
  { top: "#12bfe6", low: "#fff4c9", far: "#77e8d6", near: "#ffc07a", grass: "#ffdf62", dirt: "#f2a552" },
  { top: "#ff7d5c", low: "#fff0a0", far: "#ffb3ab", near: "#d583e0", grass: "#86e35f", dirt: "#b468dc" },
  { top: "#5a8dff", low: "#effcff", far: "#c5ecff", near: "#92d0ff", grass: "#f6feff", dirt: "#7cbff8" },
  { top: "#14cda2", low: "#f4ffca", far: "#86ecab", near: "#38c795", grass: "#b0f24a", dirt: "#d4874a" },
];
const BOSS_BIOME: Biome = { top: "#7a35ff", low: "#ffa0d8", far: "#ff86b4", near: "#9a4df0", grass: "#ffd647", dirt: "#ea5596" };
const BANDS = 14;
const HERO_SCALE = 1.16;
const RAINBOW = ["#ff4f6d", "#ff9f2e", "#ffe14a", "#4fe06a", "#38c6ff", "#b06bff"];
const PICKUP_COLOR: Record<PickupKind, string> = { shield: "#5ab8ff", rapid: "#ffd24d", slow: "#7ee0b0" };

const worldX = (x: number) => (x - GAME_WIDTH / 2) / UNIT;
const worldY = (y: number) => (GROUND_Y - y) / UNIT;

type Sign = { el: HTMLElement; text: HTMLElement; mark: HTMLElement; w: number; h: number; state: string };

export function createSpaceView3D(canvas: HTMLCanvasElement, overlay: HTMLElement | null): SpaceView {
  return new SpaceView3D(canvas, overlay);
}

class SpaceView3D implements SpaceView {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, GAME_WIDTH / GAME_HEIGHT, 1, 160);
  private readonly motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  private reduced = false;
  private activity: ReturnType<typeof watchActivity>;
  private observer: ResizeObserver;

  private models = buildAliens();
  private aliens: { group: THREE.Group; body: THREE.Mesh; mat: THREE.MeshBasicMaterial; eyes: THREE.Mesh[]; aim: number }[] = [];
  private eyeMat = new THREE.MeshBasicMaterial({ color: "#1a1233" });
  private eyeHot = new THREE.MeshBasicMaterial({ color: "#ff2244" });

  private hero = new THREE.Group();
  private torso = new THREE.Group();
  private head!: THREE.Mesh;
  private armL!: THREE.Group;
  private armR!: THREE.Group;
  private legL!: THREE.Group;
  private legR!: THREE.Group;
  private wings: THREE.Group[] = [];
  private depth = 0;
  private stride = 0;
  private facing = 0;
  private squash = 0;
  private flip = 0;
  private shootT = 0;
  private jet = 0;
  private cape = Array.from({ length: 7 }, () => ({ x: 0, y: 0 }));

  private mother: THREE.Mesh;
  private motherMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private motherModel: VoxelModel;
  private motherIn = 0;
  private motherFall = 0;

  private pickupModels = buildPickups();
  private pickups: THREE.Mesh[] = [];
  private fullBlock = buildBlock(true);
  private emptyBlock = buildBlock(false);
  private blocks: THREE.Mesh[] = [];
  private coins: THREE.Mesh[] = [];
  private stage = new THREE.Group(); // ostrůvky, bloky a mince přijíždějí společně
  private skyGeo: THREE.PlaneGeometry;
  private grassMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private dirtMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private farMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private nearMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private layers: { meshes: THREE.Object3D[]; rate: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private sun: THREE.Mesh;
  private flies = Array.from({ length: 5 }, (_, i) => ({ x: -14 + i * 7, y: 3 + (i % 3) * 2, p: i * 1.9 }));

  // Jedna dávka kostek pro všechno drobné; plní se každý snímek znovu.
  private cubes: THREE.InstancedMesh;
  private cubeM: Float32Array;
  private cubeC: Float32Array;
  private cubeN = 0;
  private p = {
    n: 0,
    x: new Float32Array(PARTICLES), y: new Float32Array(PARTICLES), z: new Float32Array(PARTICLES),
    vx: new Float32Array(PARTICLES), vy: new Float32Array(PARTICLES), vz: new Float32Array(PARTICLES),
    life: new Float32Array(PARTICLES), max: new Float32Array(PARTICLES), size: new Float32Array(PARTICLES), g: new Float32Array(PARTICLES),
    r: new Float32Array(PARTICLES), gr: new Float32Array(PARTICLES), b: new Float32Array(PARTICLES),
  };
  private colors = new Map<string, THREE.Color>();

  private signs: Sign[] = [];
  private floats: HTMLElement[] = [];
  private floatNext = 0;
  private power: HTMLElement | null = null;
  private purse: HTMLElement | null = null;
  private coinsShown = -1;
  private banner: HTMLElement | null = null;
  private powerKey = "";
  private overlayState = "";

  private world = 0;
  private rush = 0; // hrdina přebíhá do další krajiny
  private shake = 0;
  private slowmo = 0;
  private party = 0;
  private emit = 0;
  private camX = 0;
  private camY = 0;
  private biomeShift = 0;
  private now = { top: new THREE.Color(BIOMES[0].top), low: new THREE.Color(BIOMES[0].low) };
  private cssW = 0;
  private cssH = 0;
  private quality = 0;
  private slowFrames = 0;
  private frames = 0;
  private skip = false;
  private readonly v = new THREE.Vector3();
  private readonly ray = new THREE.Raycaster();
  private readonly board = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private readonly look = new THREE.Vector3();

  constructor(private canvas: HTMLCanvasElement, private overlay: HTMLElement | null) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(1);
    this.scene.background = new THREE.Color("#bfeaff");
    const solid = new THREE.MeshBasicMaterial({ vertexColors: true });
    const add = (geometry: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = this.scene) => {
      const mesh = new THREE.Mesh(geometry, mat);
      parent.add(mesh);
      return mesh;
    };

    // Obloha: vodorovné pásy barev místo hladkého přechodu.
    this.skyGeo = new THREE.PlaneGeometry(260, 130, 1, BANDS).toNonIndexed() as THREE.PlaneGeometry;
    this.skyGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.skyGeo.getAttribute("position").count * 3), 3));
    add(this.skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false })).position.set(0, 40, -90);
    this.sun = add(buildSun().geometry, solid);
    const cloudMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.25, 1.25, 1.25) });
    for (let i = 0; i < 6; i++) {
      const cloud = add(buildCloud(i).geometry, solid);
      cloud.position.set(-38 + i * 15, 15 + ((i * 5) % 9), -28 - (i % 3) * 7);
      cloud.material = cloudMat;
      cloud.scale.setScalar(0.8 + (i % 3) * 0.25);
      this.clouds.push(cloud);
    }
    // Krajina: dvě řady kopců, země a ozdoby; každá vrstva ujíždí jinou rychlostí.
    const layer = (geometry: THREE.BufferGeometry, mat: THREE.Material, y: number, z: number, rate: number, copies = 3) => {
      const meshes = Array.from({ length: copies }, () => {
        const m = add(geometry, mat);
        m.position.set(0, y, z);
        return m;
      });
      this.layers.push({ meshes, rate });
    };
    layer(buildHills(21, 1.4), this.farMat, -2, -44, 0.25);
    layer(buildHills(12, 4.1), this.nearMat, -2, -22, 0.5);
    const ground = buildGround();
    layer(ground.grass, this.grassMat, 0, 0, 1);
    layer(ground.dirt, this.dirtMat, 0, 0, 1);
    layer(buildDecor(), solid, 0, 0, 1);

    this.scene.add(this.stage);
    for (const p of PLATFORMS) {
      const m = buildIsland((p.x1 - p.x0) / UNIT);
      add(m.geometry, solid, this.stage).position.set(worldX((p.x0 + p.x1) / 2), p.up / UNIT - (9 * m.unit) / 2, 0);
    }
    for (let i = 0; i < 2; i++) this.blocks.push(add(this.fullBlock.geometry, solid, this.stage));
    const coin = buildCoin();
    for (let i = 0; i < 8; i++) this.coins.push(add(coin.geometry, solid, this.stage));
    for (let i = 0; i < 4; i++) {
      const mesh = add(this.pickupModels.shield.geometry, solid);
      mesh.visible = false;
      this.pickups.push(mesh);
    }

    const eyeGeo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
      const body = add(this.models[i].frames[0].geometry, mat, group);
      const eyes = this.models[i].eyes.map(() => add(eyeGeo, this.eyeMat, group));
      group.visible = false;
      this.scene.add(group);
      this.aliens.push({ group, body, mat, eyes, aim: 0 });
    }

    this.buildHeroRig(solid);
    this.motherModel = buildMothership();
    this.mother = add(this.motherModel.geometry, this.motherMat);
    this.mother.visible = false;

    // Kostka s pevně danými odstíny stěn; barvu dodá instance.
    const cube = new THREE.BoxGeometry(1, 1, 1);
    const shade = [0.8, 0.72, 1, 0.55, 0.96, 0.6];
    const col = new Float32Array(24 * 3);
    for (let i = 0; i < 24; i++) col.fill(shade[i >> 2], i * 3, i * 3 + 3);
    cube.setAttribute("color", new THREE.BufferAttribute(col, 3));
    this.cubes = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial({ vertexColors: true }), CUBES);
    this.cubes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CUBES * 3), 3);
    this.cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cubes.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.cubes.frustumCulled = false;
    this.cubes.count = 0;
    this.cubeM = this.cubes.instanceMatrix.array as Float32Array;
    this.cubeC = this.cubes.instanceColor.array as Float32Array;
    this.scene.add(this.cubes);

    this.paintBiome(BIOMES[0], 1);
    this.buildOverlay();
    this.activity = watchActivity(canvas);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    this.renderer.compile(this.scene, this.camera);
    canvas.style.imageRendering = "pixelated";
  }

  /** Kosmonaut složený z kloubů: hlava, trup, ruce a nohy se hýbou zvlášť. */
  private buildHeroRig(mat: THREE.Material) {
    const parts = buildHero();
    const joint = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, drop: number, parent: THREE.Object3D) => {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(geometry, mat);
      pivot.position.set(x, y, z);
      mesh.position.y = -drop;
      pivot.add(mesh);
      parent.add(pivot);
      return pivot;
    };
    const body = new THREE.Mesh(parts.body.geometry, mat);
    body.position.y = 1.15;
    this.head = new THREE.Mesh(parts.head.geometry, mat);
    this.head.position.set(0, 2.25, 0.08);
    this.torso.add(body, this.head);
    this.armL = joint(parts.arm.geometry, -0.82, 1.55, 0.1, 0.4, this.torso);
    this.armR = joint(parts.gunArm.geometry, 0.86, 1.55, 0.2, 0.62, this.torso);
    this.legL = joint(parts.leg.geometry, -0.34, 0.75, 0, 0.32, this.hero);
    this.legR = joint(parts.leg.geometry, 0.34, 0.75, 0, 0.32, this.hero);
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(parts.wing.geometry, mat);
      mesh.position.set(0.85, 0.3, 0);
      pivot.add(mesh);
      pivot.position.set(side * 0.35, 1.3, -0.65);
      if (side < 0) pivot.rotation.y = Math.PI;
      this.wings.push(pivot);
      this.torso.add(pivot);
    }
    this.hero.add(this.torso);
    this.hero.scale.setScalar(HERO_SCALE);
    this.scene.add(this.hero);
  }

  // ---------------------------------------------------------------------------------- velikost a kamera
  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.cssW = w;
    this.cssH = h;
    const dpr = window.devicePixelRatio || 1;
    // Celé násobky skutečných pixelů, aby kostky měly všude stejně velké zrno.
    const grain = Math.max(1, Math.round((Math.min(w, h * 1.5) * dpr) / 440)) + this.quality;
    this.renderer.setSize(Math.max(1, Math.round((w * dpr) / grain)), Math.max(1, Math.round((h * dpr) / grain)), false);
    this.camera.aspect = w / h;
    this.placeCamera(0);
    for (const s of this.signs) s.w = 0;
  }

  private placeCamera(time: number) {
    const cam = this.camera;
    const calm = this.reduced ? 0 : 1;
    const square = cam.aspect < 1.25;
    // Šířka desky vyplní šířku obrazu při každém poměru stran.
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(((square ? 17.6 : 19.2) * (1 + this.rush * 0.05 * calm)) / 46 / cam.aspect));
    const sh = this.shake * calm;
    const sx = Math.sin(time * 61) * sh * 0.4, sy = Math.cos(time * 53) * sh * 0.4;
    const y = (square ? 12.6 : 10.4) + this.camY * 0.05 * calm;
    cam.position.set(this.camX * 0.12 * calm + sx, y + 4.5, 45.8);
    this.look.set(this.camX * 0.03 * calm + sx, y + sy, 0);
    cam.lookAt(this.look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  toBoard(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2);
    this.ray.setFromCamera(ndc, this.camera);
    if (!this.ray.ray.intersectPlane(this.board, this.v)) return { x: GAME_WIDTH / 2, y: 0 };
    return { x: this.v.x * UNIT + GAME_WIDTH / 2, y: GROUND_Y - this.v.y * UNIT };
  }

  /** Promítne bod světa do pixelů CSS nad plátnem (výsledek je v this.v). */
  private project(x: number, y: number, z: number) {
    this.v.set(x, y, z).project(this.camera);
    this.v.x = ((this.v.x + 1) / 2) * this.cssW;
    this.v.y = ((1 - this.v.y) / 2) * this.cssH;
    return this.v;
  }

  // ------------------------------------------------------------------------------------------ HTML vrstva
  private buildOverlay() {
    if (!this.overlay) return;
    this.overlay.replaceChildren();
    const make = (cls: string, parent: HTMLElement, tag = "div") => {
      const el = document.createElement(tag);
      el.className = cls;
      parent.appendChild(el);
      return el;
    };
    for (let i = 0; i < 4; i++) {
      const el = make("galaxy-sign", this.overlay);
      el.dataset.lane = String(i);
      const mark = make("galaxy-sign-letter", el, "b");
      const text = make("galaxy-sign-text", el, "span");
      this.signs.push({ el, text, mark, w: 0, h: 0, state: "" });
    }
    for (let i = 0; i < 4; i++) this.floats.push(make("galaxy-float", this.overlay));
    this.power = make("galaxy-power", this.overlay);
    this.purse = make("galaxy-coins", this.overlay);
    this.banner = make("galaxy-boss", this.overlay);
    this.banner.textContent = "BOSS";
  }

  /** Texty se ukážou jen tehdy, když se všechny čtyři vejdou celé; jinak nesou cedule jen písmena. */
  private fitSigns() {
    if (!this.overlay || !this.cssW) return;
    const near = this.project(worldX(95), worldY(62), 0).x;
    const lane = this.project(worldX(245), worldY(62), 0).x - near;
    this.overlay.style.setProperty("--sign-max", `${Math.floor(lane - 8)}px`);
    this.overlay.dataset.letters = "false";
    const tooBig = this.signs.some((s) => s.text.textContent && (s.el.offsetHeight > Math.max(84, this.cssH * 0.18) || s.text.scrollWidth > s.text.clientWidth + 1));
    if (tooBig) this.overlay.dataset.letters = "true";
    for (const s of this.signs) {
      s.w = s.el.offsetWidth;
      s.h = s.el.offsetHeight;
    }
  }

  load(sim: SpaceEngine) {
    const answers = sim.config.answers;
    this.signs.forEach((s, i) => {
      const a = sim.aliens[i];
      s.mark.textContent = a?.label ?? "";
      s.text.textContent = answers?.[i] ?? "";
      s.state = "";
      s.w = 0;
    });
    this.motherFall = 0;
    this.party = 0;
    if (!sim.config.boss) this.motherIn = 0;
    if (!answers) return;
    if ((sim.config.round ?? 0) === 0) this.biomeShift = Math.floor(Math.random() * BIOMES.length);
    this.rush = 1;
  }

  popText(text: string, color: string, x: number, y: number) {
    const el = this.floats[this.floatNext];
    if (!el) return;
    this.floatNext = (this.floatNext + 1) % this.floats.length;
    const at = this.project(worldX(x), worldY(y), 0);
    el.textContent = text;
    el.style.color = color;
    el.style.left = `${Math.max(50, Math.min(this.cssW - 50, at.x))}px`;
    el.style.top = `${Math.max(40, at.y)}px`;
    el.classList.remove("is-on");
    void el.offsetWidth;
    el.classList.add("is-on");
  }

  // ------------------------------------------------------------------------------------------- události
  private spark(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, g: number, c: THREE.Color) {
    const p = this.p;
    const i = p.n < PARTICLES ? p.n++ : Math.floor(Math.random() * PARTICLES);
    p.x[i] = x; p.y[i] = y; p.z[i] = z;
    p.vx[i] = vx; p.vy[i] = vy; p.vz[i] = vz;
    p.life[i] = p.max[i] = life; p.size[i] = size; p.g[i] = g;
    p.r[i] = c.r; p.gr[i] = c.g; p.b[i] = c.b;
  }

  private color(hex: string) {
    let c = this.colors.get(hex);
    if (!c) this.colors.set(hex, (c = new THREE.Color(hex)));
    return c;
  }

  /** Model se rozpadne na vlastní kostky, které odletí od místa zásahu. */
  private shatter(model: VoxelModel, at: THREE.Vector3, scale: number, limit: number, power: number) {
    const n = this.reduced ? Math.min(24, limit) : limit;
    const step = Math.max(1, model.cells.length / n);
    for (let k = 0; k < model.cells.length; k += step) {
      const c = model.cells[Math.floor(k)];
      const d = Math.hypot(c.x, c.y, c.z) || 1;
      const sp = this.reduced ? 1.5 : power * (0.4 + Math.random());
      this.spark(
        at.x + c.x * scale, at.y + c.y * scale, at.z + c.z * scale,
        (c.x / d) * sp + (Math.random() - 0.5) * 3, (c.y / d) * sp + Math.random() * power * 0.6, (c.z / d) * sp * 0.8 + Math.random() * 3,
        0.9 + Math.random() * 0.8, model.unit * scale * Math.min(2, Math.sqrt(step)) * 0.95, 20, c.color,
      );
    }
  }

  alienDown(i: number, cause: "correct" | "wrong" | "hint" | "landed") {
    const a = this.aliens[i];
    if (!a) return;
    const at = a.group.position;
    this.shatter(this.models[i].frames[0], at, a.group.scale.x, cause === "correct" ? 260 : cause === "hint" ? 70 : 150, cause === "correct" ? 11 : 7);
    this.signs[i].state = cause;
    if (cause === "correct") {
      this.ring(at.x, at.y, "#ffffff", 0.6);
      RAINBOW.forEach((c, k) => this.ring(at.x, at.y, c, 0.8 + k * 0.12, 14));
      // Z poraženého vetřelce vyletí mince.
      for (let k = 0; k < (this.reduced ? 0 : 16); k++)
        this.spark(at.x, at.y, 1, (Math.random() - 0.5) * 12, 6 + Math.random() * 8, Math.random() * 3, 1.3, 0.5, 22, this.color(k % 3 ? "#ffd23f" : "#fff6b0"));
      this.shake = 0.8;
      this.slowmo = 0.25;
      this.party = 0.001;
    } else if (cause !== "hint") {
      this.ring(at.x, at.y, "#ff5d73", 0.6);
      this.shake = 0.8;
    }
  }

  victory(sim: SpaceEngine) {
    if (sim.config.boss) {
      this.motherFall = 0.001;
      this.shake = 1.4;
    }
    const n = this.reduced ? 0 : sim.config.boss ? 200 : 100;
    for (let k = 0; k < n; k++)
      this.spark((Math.random() - 0.5) * 38, 23 + Math.random() * 9, Math.random() * 6 - 2, (Math.random() - 0.5) * 4, -1 - Math.random() * 4, 0,
        2 + Math.random() * 1.2, 0.28 + Math.random() * 0.22, 4, this.color(CONFETTI_COLORS[k % CONFETTI_COLORS.length]));
  }

  private ring(x: number, y: number, hex: string, speed = 1, count = 30) {
    if (this.reduced) return;
    const c = this.color(hex), turn = Math.random();
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + turn;
      this.spark(x, y, 1, Math.cos(a) * 16 * speed, Math.sin(a) * 16 * speed, 0, 0.6, 0.5, 0, c);
    }
  }

  burst(x: number, y: number, hex: string, count: number) {
    const c = this.color(hex);
    const n = this.reduced ? Math.min(6, count) : count;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
      this.spark(worldX(x), worldY(y), 1, Math.cos(a) * sp, Math.sin(a) * sp + 3, Math.random() * 3, 0.45 + Math.random() * 0.4, 0.24 + Math.random() * 0.2, 18, k % 4 ? c : this.color("#ffffff"));
    }
  }

  private puff(count: number, spread: number) {
    if (this.reduced) return;
    const { x, y } = this.hero.position;
    for (let k = 0; k < count; k++)
      this.spark(x + (Math.random() - 0.5) * 0.8, y + 0.15, 0.6, (Math.random() - 0.5) * spread, 0.5 + Math.random() * 2, Math.random(), 0.3 + Math.random() * 0.25, 0.3 + Math.random() * 0.2, 0, this.color(k % 2 ? "#ffffff" : "#fff0cf"));
  }

  shipHit(blocked: boolean) {
    this.shake = blocked ? 0.4 : 1.2;
    this.squash = -0.35;
  }

  fired() {
    this.shootT = 0.32;
    this.squash = -0.12;
    const { x, y } = this.hero.position;
    if (!this.reduced)
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI;
        this.spark(x + this.gunX(), y + 3.9, this.depth + 0.8, Math.cos(a) * 5, Math.sin(a) * 6, 0, 0.18, 0.28, 0, this.color(k % 2 ? "#ffffff" : "#ffe14a"));
      }
  }

  private gunX() {
    return 0.5 * Math.cos(this.facing);
  }

  jumped(air: boolean) {
    this.squash = 0.3;
    if (air) {
      this.jet = 0.35;
      this.flip = 1;
    }
    this.puff(air ? 4 : 8, 6);
  }

  landed() {
    this.squash = -0.32;
    this.puff(10, 9);
  }

  coin(x: number, y: number) {
    this.burst(x, y, "#ffd23f", 9);
  }

  bumped(index: number) {
    const m = this.blocks[index];
    this.shake = Math.max(this.shake, 0.25);
    for (let k = 0; k < (this.reduced ? 0 : 12); k++)
      this.spark(m.position.x, m.position.y + 0.8, 0.8, (Math.random() - 0.5) * 10, 4 + Math.random() * 6, Math.random() * 3, 0.6, 0.26, 20, this.color(RAINBOW[k % 6]));
  }

  // ------------------------------------------------------------------------------------------- snímek
  /** Natočená kostka do společné dávky. */
  private cube(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: THREE.Color, k = 1, spin = 0) {
    if (this.cubeN >= CUBES) return;
    const o = this.cubeN * 16, m = this.cubeM, q = this.cubeN * 3;
    this.cubeN++;
    const cos = spin ? Math.cos(spin) : 1, sin = spin ? Math.sin(spin) : 0;
    // otočení kolem Y a pak kolem X o stejný úhel
    m[o] = cos * sx; m[o + 1] = sin * sin * sx; m[o + 2] = -sin * cos * sx; m[o + 3] = 0;
    m[o + 4] = 0; m[o + 5] = cos * sy; m[o + 6] = sin * sy; m[o + 7] = 0;
    m[o + 8] = sin * sz; m[o + 9] = -sin * cos * sz; m[o + 10] = cos * cos * sz; m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
    this.cubeC[q] = c.r * k; this.cubeC[q + 1] = c.g * k; this.cubeC[q + 2] = c.b * k;
  }

  frame(sim: SpaceEngine, rawDt: number) {
    if (!this.activity.active()) return;
    // Při čtení otázky nebo vysvětlení stačí poloviční snímková frekvence (šetří baterii).
    const busy = sim.running || this.p.n > 0 || this.rush > 0.02 || sim.spawn < 1.2 || this.party > 0;
    this.skip = !busy && !this.skip;
    if (this.skip) return;
    let dt = busy ? rawDt : Math.min(0.05, rawDt * 2);
    this.watchSpeed(sim, rawDt);
    this.reduced = prefersReducedMotion(this.motionQuery);
    if (this.slowmo > 0) {
      this.slowmo -= dt;
      if (!this.reduced) dt *= 0.35;
    }
    this.rush = this.reduced ? 0 : Math.max(0, this.rush - dt * 0.9);
    this.shake = damp(this.shake, 0, 6, dt);
    this.camX = damp(this.camX, worldX(sim.shipX), 4, dt);
    this.camY = damp(this.camY, sim.jump / UNIT, 5, dt);
    this.placeCamera(sim.time);

    this.cubeN = 0;
    this.drawWorld(sim, dt);
    this.drawStage(sim);
    this.drawBoss(sim, dt);
    this.drawAliens(sim, dt);
    this.drawHero(sim, dt);
    this.drawShots(sim, dt);
    this.drawParticles(dt);
    this.cubes.count = this.cubeN;
    // Do grafiky se posílá jen použitá část dávky.
    const matrix = this.cubes.instanceMatrix, tint = this.cubes.instanceColor!;
    matrix.clearUpdateRanges();
    matrix.addUpdateRange(0, this.cubeN * 16);
    matrix.needsUpdate = true;
    tint.clearUpdateRanges();
    tint.addUpdateRange(0, this.cubeN * 3);
    tint.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.updateOverlay(sim);
  }

  /** Když zařízení nestíhá, zvětší se zrno obrazu (méně pixelů); zpátky se už nemění, ať obraz neskáče. */
  private watchSpeed(sim: SpaceEngine, dt: number) {
    if (!sim.running || this.quality >= 1) return;
    this.frames++;
    if (dt > 0.024) this.slowFrames++;
    if (this.frames < 90) return;
    if (this.slowFrames > 45) {
      this.quality++;
      this.resize();
    }
    this.frames = this.slowFrames = 0;
  }

  private paintBiome(b: Biome, k: number) {
    this.grassMat.color.lerp(this.color(b.grass), k);
    this.dirtMat.color.lerp(this.color(b.dirt), k);
    this.farMat.color.lerp(this.color(b.far), k);
    this.nearMat.color.lerp(this.color(b.near), k);
    const { top, low } = this.now;
    if (k < 1 && Math.abs(top.r - this.color(b.top).r) + Math.abs(top.g - this.color(b.top).g) + Math.abs(low.b - this.color(b.low).b) < 0.004) return;
    top.lerp(this.color(b.top), k);
    low.lerp(this.color(b.low), k);
    const attr = this.skyGeo.getAttribute("color") as THREE.BufferAttribute;
    const c = this.scratch;
    for (let band = 0; band < BANDS; band++) {
      c.copy(top).lerp(low, Math.max(0, Math.min(1, (band - 4) / 5)));
      for (let v = 0; v < 6; v++) attr.setXYZ(band * 6 + v, c.r, c.g, c.b);
    }
    attr.needsUpdate = true;
  }
  private readonly scratch = new THREE.Color();

  private drawWorld(sim: SpaceEngine, dt: number) {
    const t = sim.time, calm = this.reduced ? 0 : 1;
    const biome = sim.config.boss ? BOSS_BIOME : BIOMES[((sim.config.round ?? 0) + this.biomeShift) % BIOMES.length];
    this.paintBiome(biome, this.reduced ? 1 : 1 - Math.exp(-3 * dt));
    this.world += this.rush * 46 * dt;
    for (const { meshes, rate } of this.layers) {
      const off = (this.world * rate) % WORLD.length;
      meshes.forEach((m, i) => (m.position.x = (i - 0.5) * WORLD.length - off));
    }
    this.clouds.forEach((c, i) => {
      c.position.x -= (0.35 + (i % 3) * 0.2 + this.rush * 9) * dt * calm;
      if (c.position.x < -46) c.position.x = 46;
      c.position.y += Math.sin(t * 1.1 + i * 2) * 0.004 * calm;
    });
    // Slunce se kolébá a kolem něj obíhají paprsky.
    this.sun.position.set(-17, this.camera.aspect < 1.25 ? 31 : 22.5, -40);
    this.sun.rotation.z = Math.sin(t * 1.2) * 0.12 * calm;
    this.sun.visible = !sim.config.boss;
    if (this.sun.visible)
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + t * 0.35 * calm, r = 4.9 + (k % 2) * 0.5 + Math.sin(t * 3 + k) * 0.2 * calm;
        this.cube(this.sun.position.x + Math.cos(a) * r, this.sun.position.y + Math.sin(a) * r, -40, 0.75, 0.75, 0.4, this.color(k % 2 ? "#ffe85c" : "#ffb52e"));
      }
    // Motýli nad loukou.
    if (this.reduced) return;
    this.flies.forEach((f, i) => {
      f.x -= this.rush * 40 * dt;
      if (f.x < -24) f.x += 48;
      const x = f.x + Math.sin(t * 0.7 + f.p) * 3, y = f.y + Math.sin(t * 1.7 + f.p) * 1.1, flap = Math.abs(Math.sin(t * 11 + f.p));
      const c = this.color(RAINBOW[(i * 2 + 1) % 6]);
      this.cube(x - 0.28 * flap - 0.05, y, -3, 0.5 * flap + 0.08, 0.5, 0.12, c);
      this.cube(x + 0.28 * flap + 0.05, y, -3, 0.5 * flap + 0.08, 0.5, 0.12, c);
      this.cube(x, y, -2.95, 0.12, 0.55, 0.12, this.color("#241a4d"));
    });
  }

  private drawStage(sim: SpaceEngine) {
    const t = sim.time, calm = this.reduced ? 0 : 1;
    this.stage.position.x = this.rush * this.rush * 44;
    sim.blocks.forEach((b, i) => {
      const m = this.blocks[i];
      const pop = Math.sin(b.bump * Math.PI) * calm;
      m.geometry = (b.full ? this.fullBlock : this.emptyBlock).geometry;
      m.position.set(worldX(b.x), worldY(b.y) + pop * 0.9 + (b.full ? Math.sin(t * 2.4 + i * 2) * 0.12 * calm : 0), 0);
      m.rotation.y = b.full ? Math.sin(t * 1.6 + i) * 0.3 * calm : 0;
      m.scale.setScalar(1 + pop * 0.25);
    });
    this.coins.forEach((m, i) => {
      const c = sim.coins[i];
      m.visible = !!c && !c.taken;
      if (!c) return;
      m.position.set(worldX(c.x), worldY(c.y) + Math.sin(t * 3 + i * 0.7) * 0.14 * calm, 0);
      m.rotation.y = (t * 3.4 + i * 0.4) * calm;
    });
    this.pickups.forEach((mesh, i) => {
      const p = sim.pickups[i];
      mesh.visible = !!p && (p.t < 7.5 || Math.floor(p.t * 8) % 2 === 0 || this.reduced);
      if (!p) return;
      mesh.geometry = this.pickupModels[p.kind].geometry;
      mesh.position.set(worldX(p.x), worldY(p.y) + Math.sin(p.t * 4) * 0.2 * calm, 0.6);
      mesh.rotation.y = Math.sin(p.t * 3) * 0.7 * calm;
      const c = this.color(PICKUP_COLOR[p.kind]);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + p.t * 2.4 * calm;
        this.cube(mesh.position.x + Math.cos(a) * 1.7, mesh.position.y + Math.sin(a) * 1.7, 0.2, 0.28, 0.28, 0.28, k % 2 ? c : this.color("#ffffff"));
      }
    });
  }

  private drawBoss(sim: SpaceEngine, dt: number) {
    // Mateřská loď se vznáší za vetřelci; po poslední správné odpovědi se rozpadne.
    const boss = !!sim.config.boss, t = sim.time, calm = this.reduced ? 0 : 1;
    this.motherIn = boss ? Math.min(1, this.motherIn + dt * 0.7) : 0;
    this.mother.visible = boss && this.motherFall < 1;
    if (!this.mother.visible) return;
    const e = this.reduced ? 1 : 1 - Math.pow(1 - this.motherIn, 3);
    const m = this.mother.position;
    m.set(Math.sin(t * 0.5) * 2 * calm, 19 + (1 - e) * 24 + Math.sin(t * 1.3) * 0.5 * calm - this.motherFall * 3, -17);
    this.mother.rotation.set(0.3, 0, Math.sin(t * 0.8) * 0.06 * calm);
    // Zlobivé oči sledují hrdinu.
    const dir = Math.max(-1, Math.min(1, worldX(sim.shipX) / 12));
    for (const s of [-1, 1]) {
      this.cube(m.x + s * 4.4, m.y + 0.6, m.z + 9.4, 3.2, 2.6, 0.5, this.color("#ffffff"));
      this.cube(m.x + s * 4.4 + dir * 0.7, m.y + 0.3, m.z + 9.8, 1.3, 1.5, 0.5, this.color("#241a4d"));
      this.cube(m.x + s * 4.1, m.y + 2.2, m.z + 9.9, 3.8, 0.7, 0.6, this.color("#ff3f8e"));
    }
    if (this.motherFall <= 0) return void this.motherMat.color.setScalar(1);
    const before = Math.floor(this.motherFall * 7);
    this.motherFall += dt * 0.75;
    this.motherMat.color.setScalar(1 + Math.max(0, Math.sin(this.motherFall * 40)) * 0.8 * calm);
    if (Math.floor(this.motherFall * 7) !== before && !this.reduced) {
      this.shake = 0.7;
      const x = m.x + (Math.random() - 0.5) * 22, y = m.y + (Math.random() - 0.5) * 4;
      this.ring(x, y, "#fff07a", 0.6, 18);
      for (let j = 0; j < 26; j++)
        this.spark(x, y, m.z + 9, (Math.random() - 0.5) * 16, (Math.random() - 0.3) * 14, Math.random() * 8, 0.8 + Math.random() * 0.5, 0.7, 14, this.color(RAINBOW[j % 6]));
    }
    if (this.motherFall >= 1) this.shatter(this.motherModel, m, 1, 420, 18);
  }

  private drawAliens(sim: SpaceEngine, dt: number) {
    const t = sim.time;
    const beat = Math.floor(t * (sim.config.boss ? 4 : 2.6));
    const won = sim.result === "correct";
    for (let i = 0; i < 4; i++) {
      const view = this.aliens[i];
      const a = sim.aliens[i];
      const alive = !!a?.alive;
      const appear = this.reduced ? 1 : Math.max(0, Math.min(1, (sim.spawn - 0.35 - i * 0.13) / 0.5));
      view.group.visible = alive && appear > 0;
      if (!a || !alive) continue;
      const pos = sim.alienPos(a, i);
      const x = worldX(pos.x + a.w / 2), y = worldY(pos.y + a.h / 2);
      // Vetřelec vyskočí z duhového portálu.
      if (sim.spawn < 1.5 && !this.reduced) {
        const open = Math.sin(Math.max(0, Math.min(1, (sim.spawn - i * 0.13) / 1.1)) * Math.PI) * 3.1;
        if (open > 0.1)
          for (let k = 0; k < 18; k++) {
            const an = (k / 18) * Math.PI * 2 + t * 6;
            this.cube(x + Math.cos(an) * open, y + Math.sin(an) * open, -1.6, 0.5, 0.5, 0.5, this.color(RAINBOW[k % 6]), 1, an);
          }
      }
      if (!view.group.visible) continue;
      const model = this.models[i];
      const aimed = sim.aim === i && sim.running;
      view.aim = damp(view.aim, aimed ? 1 : 0, 14, dt);
      const charging = a.charge > 0;
      const calm = this.reduced ? 0 : 1;
      const wave = Math.sin(t * 5.2 + i * 1.3);
      const fear = (sim.danger > 0 ? 0 : view.aim) * Math.sin(t * 42) * 0.07 * calm;
      const flee = won && !this.reduced ? Math.max(0, sim.resultAge - 0.35 - i * 0.08) ** 2 : 0;
      const side = i < 2 ? -1 : 1;
      view.group.position.set(x + fear + flee * side * 22, y + wave * 0.16 * calm + flee * 16, 0);
      // Pružné poskakování: dole se zmáčkne, nahoře natáhne.
      const size = easeOutBack(appear, 2.2) * ((sim.config.boss ? 1.08 : 1) + view.aim * 0.08);
      const st = wave * 0.055 * calm;
      view.group.scale.set(size * (1 - st), size * (1 + st), size);
      view.group.rotation.set(i === 3 ? 0.3 : 0.08, (1 - appear) * 7 + Math.sin(t * 1.4 + i) * 0.28 * calm, (charging ? Math.sin(t * 50) * 0.07 : Math.sin(t * 2.6 + i) * 0.05) * calm + flee * side * -6);
      view.body.geometry = model.frames[this.reduced ? 0 : (beat + i) % 2].geometry;
      const pulse = charging ? 1.2 + Math.sin(t * 24) * 0.3 * calm : 1 + view.aim * 0.1;
      view.mat.color.setRGB(pulse, charging ? 0.7 : pulse, charging ? 0.7 : pulse);
      const dir = Math.max(-1, Math.min(1, (worldX(sim.shipX) - x) / 9));
      const blink = !charging && (t * 0.8 + i * 1.7) % 4 > 3.86;
      view.eyes.forEach((eye, k) => {
        const e = model.eyes[k];
        const s = e.size * (charging ? 1.25 : 1 - view.aim * 0.25);
        eye.position.set(e.x + dir * e.size * 0.42, e.y - (blink ? 0 : e.size * 0.3), e.z);
        eye.scale.set(blink ? s * 1.7 : s, blink ? 0.12 : s, 0.24);
        eye.material = charging ? this.eyeHot : this.eyeMat;
      });
      // Zaměřovací rohy kolem vetřelce, kterého hrdina právě trefí.
      if (view.aim > 0.05 && sim.running) {
        const c = this.color("#ffffff"), ink = this.color("#241a4d");
        const r = 3.35 - view.aim * 0.35 + Math.sin(t * 8) * 0.1 * calm, l = 1.1 * view.aim;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          this.cube(x + sx * (r - 0.4), y + sy * r * 0.82, 2, l, 0.24, 0.2, c);
          this.cube(x + sx * r, y + sy * (r * 0.82 - 0.4), 2, 0.24, l, 0.2, c);
          this.cube(x + sx * (r - 0.4), y + sy * r * 0.82, 1.8, l + 0.24, 0.48, 0.2, ink);
          this.cube(x + sx * r, y + sy * (r * 0.82 - 0.4), 1.8, 0.48, l + 0.24, 0.2, ink);
        }
      }
    }
    // Když je správný vetřelec nízko, varovná čára ukáže, kam až nesmí.
    if (sim.danger > 0 && sim.running)
      for (let k = 0; k < 24; k++) this.cube((k - 11.5) * 1.6, worldY(LANDING_Y), 1.2, 0.9, 0.24, 0.24, this.color((k + Math.floor(t * 6 * (this.reduced ? 0 : 1))) % 2 ? "#ff3d5a" : "#ffffff"));
  }

  private drawHero(sim: SpaceEngine, dt: number) {
    const t = sim.time, calm = this.reduced ? 0 : 1;
    const run = sim.running ? Math.min(1, Math.abs(sim.shipVx) / 260) : 0;
    const pace = Math.max(run, this.rush > 0.05 ? 1 : 0);
    const won = sim.result === "correct";
    if (won) this.party += dt;
    const air = !sim.grounded;
    const dance = won && !air ? Math.abs(Math.sin(this.party * 7)) * 1.3 * calm : 0;
    const x = worldX(sim.shipX), y = sim.jump / UNIT + dance;
    this.stride += dt * (6 + 11 * pace);
    this.shootT = Math.max(0, this.shootT - dt);
    this.squash = damp(this.squash, 0, 9, dt);
    this.jet = Math.max(0, this.jet - dt);
    this.flip = Math.max(0, this.flip - dt * 2.4);
    const want = this.rush > 0.05 ? 1.15 : run > 0.12 ? Math.sign(sim.shipVx) * 1.05 : 0;
    this.facing = damp(this.facing, want, 14, dt);

    // Pod ostrůvkem běží před ním, aby ho nikdy nezakryl; na ostrůvku stojí uprostřed.
    const below = PLATFORMS.some((p) => sim.shipX > p.x0 - 24 && sim.shipX < p.x1 + 24 && sim.jump < p.up - 1);
    this.depth = damp(this.depth, below ? 2.4 : 0.7, 16, dt);
    this.hero.position.set(x, y, this.depth);
    this.hero.visible = !(sim.invuln > 0 && Math.floor(t * 14) % 2 === 0) || this.reduced;
    const sq = this.squash * calm;
    this.hero.scale.set(HERO_SCALE * (1 - sq * 0.6), HERO_SCALE * (1 + sq), HERO_SCALE * (1 - sq * 0.6));
    const spin = won && !this.reduced ? this.party * 7 : 0;
    this.hero.rotation.set(0, this.facing + spin, (this.flip > 0 ? (1 - this.flip) * Math.PI * -2 * (Math.sign(sim.shipVx) || 1) : 0) * calm);

    const swing = Math.sin(this.stride) * pace * calm;
    const breathe = Math.sin(t * 3) * 0.03 * calm;
    this.torso.position.y = Math.abs(Math.cos(this.stride)) * 0.14 * pace * calm + breathe;
    this.torso.rotation.x = pace * 0.16;
    this.head.rotation.set(sim.aim >= 0 && !pace ? -0.22 : 0, Math.sin(t * 0.9) * 0.15 * calm * (1 - pace), Math.sin(this.stride) * 0.05 * pace * calm);
    this.legL.rotation.x = air ? -0.9 : swing * 1.05;
    this.legR.rotation.x = air ? 0.55 : -swing * 1.05;
    const cheer = won ? 1 : 0;
    this.armL.rotation.set(cheer ? 0 : air ? -2.4 : -swing, 0, cheer ? -2.7 + Math.sin(t * 14) * 0.3 * calm : -0.16);
    // Ruka se zbraní se při výstřelu a míření zvedne nad hlavu.
    const raise = cheer || this.shootT > 0 || (sim.running && sim.aim >= 0);
    this.armR.rotation.set(raise ? -Math.PI + (this.shootT > 0.2 ? 0.35 : 0) : swing, 0, cheer ? Math.sin(t * 14) * 0.3 * calm : raise ? 0.1 : 0.16);
    this.wings.forEach((w) => {
      w.visible = sim.streak >= 4;
      w.rotation.z = Math.sin(t * (air ? 22 : 7)) * 0.35 * calm;
    });

    // Prášek od bot, plameny batohu a duhová stopa při sérii.
    this.emit += dt;
    if (this.emit > 0.05 && !this.reduced) {
      this.emit = 0;
      if (pace > 0.5 && !air) this.puff(1, 3);
      if (this.jet > 0) for (let k = 0; k < 4; k++) this.spark(x + (Math.random() - 0.5) * 0.7, y + 0.6, -0.5, (Math.random() - 0.5) * 2, -7 - Math.random() * 4, 0, 0.35, 0.42, 0, this.color(["#ffffff", "#ffe14a", "#ff9f2e", "#ff4f6d"][k]));
      if (sim.streak >= 3 && (pace > 0.3 || air)) RAINBOW.forEach((c, k) => this.spark(x, y + 0.5 + k * 0.32, -0.7, -Math.sign(sim.shipVx || 1) * 1.5, 0, 0, 0.5, 0.32, 0, this.color(c)));
    }
    // Pláštík od dvou správných odpovědí v řadě: články dobíhají jeden druhého.
    if (sim.streak >= 2) {
      const back = pace > 0.1 ? -Math.sign(this.facing || 1) : 0;
      this.cape.forEach((c, k) => {
        const px = k ? this.cape[k - 1].x : x, py = k ? this.cape[k - 1].y : y + 1.95;
        const tx = px + back * 0.26 + Math.sin(t * 7 - k * 0.8) * 0.05 * calm, ty = py - 0.28 + pace * 0.13;
        c.x = this.reduced ? tx : damp(c.x, tx, 30, dt);
        c.y = this.reduced ? ty : damp(c.y, ty, 30, dt);
        this.cube(c.x, c.y, this.depth - 0.85 - k * 0.04, 0.95 + k * 0.07, 0.34, 0.16, this.color(k % 2 ? "#ff3f8e" : "#ff6aa8"));
      });
    }
    // Zlatý ukazatel nabití pod hrdinou.
    const charge = 1 - sim.cooldown / sim.shotInterval;
    if (sim.running || this.rush > 0)
      for (let k = 0; k < 6; k++) this.cube(x + (k - 2.5) * 0.46, -1.15, 5.3, 0.38, 0.38, 0.2, this.color(charge >= (k + 1) / 6 - 0.01 ? "#ffe14a" : "#5b4a86"));
    if (sim.shield) {
      const c = this.color("#38c6ff"), w = this.color("#ffffff");
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2 + t * 1.6 * calm;
        this.cube(x + Math.cos(a) * 2.5, y + 1.8 + Math.sin(a) * 2.5, Math.sin(a * 3 + t * 4 * calm) * 0.5 + 0.4 + this.depth, 0.34, 0.34, 0.34, k % 4 ? c : w, 1, a);
      }
    }
    // Stín na místě, kam hrdina dopadne.
    const floor = Math.max(0, ...PLATFORMS.filter((p) => sim.shipX > p.x0 - 10 && sim.shipX < p.x1 + 10 && p.up <= sim.jump + 0.5).map((p) => p.up)) / UNIT;
    const s = Math.max(0.6, 1.7 - (y - floor) * 0.16);
    this.cube(x, floor + 0.03, this.depth, s, 0.03, s * 0.8, this.color("#3a2a6b"));
    // Tečky ukážou, kam výstřel poletí.
    if (sim.running && sim.aim >= 0) {
      const top = this.aliens[sim.aim].group.position.y - 2.4;
      const c = this.color(LANE_COLORS[sim.aim]), w = this.color("#ffffff"), off = (t * 6 * calm) % 1.4;
      for (let v = y + 4.4 + off; v < top; v += 1.4) {
        this.cube(x, v, -0.4, 0.42, 0.62, 0.1, w);
        this.cube(x, v, -0.3, 0.26, 0.46, 0.12, c);
      }
    }
  }

  private drawShots(sim: SpaceEngine, dt: number) {
    const t = sim.time, spin = this.reduced ? 0.78 : t * 12;
    const white = this.color("#ffffff"), gold = this.color("#ffe14a");
    for (const b of sim.bullets) {
      const x = worldX(b.x), y = worldY(b.y);
      this.cube(x, y, 0.4, 0.62, 0.62, 0.62, gold, 1, spin);
      this.cube(x, y, 0.5, 0.36, 1.2, 0.36, white);
      this.cube(x, y, 0.5, 1.2, 0.36, 0.36, white);
      if (sim.streak >= 2) for (const s of [-1, 1]) this.cube(x + s * 0.95, y - 0.8 + Math.sin(t * 20) * s * 0.2, 0.4, 0.4, 0.4, 0.4, this.color("#ff6aa8"), 1, spin);
      if (sim.streak >= 4) for (const s of [-1, 1]) this.cube(x + s * 1.7, y - 1.5, 0.4, 0.46, 0.46, 0.46, this.color("#38c6ff"), 1, spin);
      // Duhový ocas komety.
      if (!this.reduced && Math.random() < dt * 90) this.spark(x + (Math.random() - 0.5) * 0.4, y - 0.6, 0.2, (Math.random() - 0.5) * 2, -2, 0, 0.45, 0.42, 0, this.color(RAINBOW[Math.floor(t * 30) % 6]));
    }
    const red = this.color("#ff2f55"), ink = this.color("#5a0f35");
    for (const b of sim.bolts) {
      const x = worldX(b.x), y = worldY(b.y);
      this.cube(x, y, 0.4, 0.95, 0.95, 0.95, red, 1, this.reduced ? 0.7 : t * 9);
      this.cube(x, y, 0.9, 0.42, 0.42, 0.42, white);
      this.cube(x, y + 0.9, 0.2, 0.44, 0.9, 0.3, this.color("#ff9f2e"));
      this.cube(x, y, 0.1, 1.35, 1.35, 0.1, ink, 1);
      this.warn(b.x, t);
    }
    for (let i = 0; i < 4; i++) {
      const a = sim.aliens[i];
      if (a?.alive && a.charge > 0) this.warn(sim.alienPos(a, i).x + a.w / 2, t);
    }
  }

  /** Blikající značka na zemi: sem dopadne střela, uhni. */
  private warn(x: number, t: number) {
    const s = 1.8 + (this.reduced ? 0 : Math.sin(t * 14) * 0.3), c = this.color("#ff2f55");
    this.cube(worldX(x), 0.05, 1.6, s, 0.08, s * 0.8, c);
    this.cube(worldX(x), 0.09, 1.6, s * 0.5, 0.08, s * 0.4, this.color("#ffffff"));
  }

  private drawParticles(dt: number) {
    const p = this.p;
    const c = this.colors.get("tmp") ?? new THREE.Color();
    this.colors.set("tmp", c);
    for (let i = 0; i < p.n; i++) {
      p.life[i] -= dt;
      // Konfety a úlomky se od země lehce odrazí.
      if (p.g[i] && p.y[i] < 0.15 && p.vy[i] < 0 && p.z[i] < 5) p.vy[i] *= -0.45;
      if (p.life[i] <= 0) {
        const l = --p.n;
        if (l !== i) for (const key of ["x", "y", "z", "vx", "vy", "vz", "life", "max", "size", "g", "r", "gr", "b"] as const) p[key][i] = p[key][l];
        i--;
        continue;
      }
      p.vy[i] -= p.g[i] * dt;
      p.x[i] += p.vx[i] * dt;
      p.y[i] += p.vy[i] * dt;
      p.z[i] += p.vz[i] * dt;
      const left = p.life[i] / p.max[i];
      const s = p.size[i] * Math.min(1, left * 2.2);
      c.setRGB(p.r[i], p.gr[i], p.b[i]);
      this.cube(p.x[i], p.y[i], p.z[i], s, s, s, c, 1 + Math.max(0, left - 0.75) * 3, this.reduced || !p.g[i] ? 0 : p.life[i] * 7 + i);
    }
  }

  private updateOverlay(sim: SpaceEngine) {
    if (!this.overlay || !this.cssW) return;
    if (!this.signs[0].w && sim.aliens.length) this.fitSigns();
    for (let i = 0; i < 4; i++) {
      const s = this.signs[i];
      const a = sim.aliens[i];
      const keep = s.state === "correct" || (s.state === "wrong" && sim.running);
      const show = !!a && (a.alive ? sim.spawn > 0.55 && sim.result !== "correct" : keep);
      const state = `${show ? 1 : 0}${s.state}${sim.aim === i && sim.running ? "aim" : ""}`;
      if (s.el.dataset.key !== state) {
        s.el.dataset.key = state;
        s.el.dataset.show = String(show);
        s.el.dataset.state = s.state;
        s.el.dataset.aim = String(sim.aim === i && sim.running);
      }
      if (!show || !a) continue;
      const pos = sim.alienPos(a, i);
      // Cedule visí nad hlavou vetřelce, takže ji střely ani výbuchy nezakryjí.
      const at = this.project(worldX(pos.x + a.w / 2), worldY(pos.y + a.h / 2) + 2.65, 0);
      const half = s.w / 2 + 4;
      const x = Math.max(half, Math.min(this.cssW - half, at.x)) - s.w / 2;
      const y = Math.max(4, at.y - s.h);
      s.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    const state = `${sim.danger > 0 && sim.running}|${sim.flash.a > 0.02 ? sim.flash.color : ""}|${sim.banner > 0}`;
    if (state !== this.overlayState) {
      this.overlayState = state;
      this.overlay.dataset.danger = String(sim.danger > 0 && sim.running);
      this.overlay.dataset.flash = sim.flash.a > 0.02 ? (sim.flash.color === "#7ee0b0" ? "good" : "bad") : "";
      if (this.banner) this.banner.dataset.show = String(sim.banner > 0);
    }
    if (this.purse && sim.coinCount !== this.coinsShown) {
      this.coinsShown = sim.coinCount;
      this.purse.textContent = `🪙 ${sim.coinCount}/${COINS_FOR_PRIZE}`;
      this.purse.classList.remove("is-on");
      void this.purse.offsetWidth;
      this.purse.classList.add("is-on");
    }
    const key = `${Math.ceil(sim.rapid)}|${Math.ceil(sim.slow)}|${sim.shield}`;
    if (this.power && key !== this.powerKey) {
      this.powerKey = key;
      const chips: string[] = [];
      if (sim.shield) chips.push("🛡️");
      if (sim.rapid > 0) chips.push(`⚡ ${Math.ceil(sim.rapid)}`);
      if (sim.slow > 0) chips.push(`🐌 ${Math.ceil(sim.slow)}`);
      this.power.replaceChildren(...chips.map((text) => {
        const el = document.createElement("span");
        el.textContent = text;
        return el;
      }));
    }
  }

  dispose() {
    this.activity.stop();
    this.observer.disconnect();
    this.overlay?.replaceChildren();
    // Pózy a modely, které zrovna nejsou ve scéně, se uvolní zvlášť.
    for (const m of this.models) for (const f of m.frames) f.geometry.dispose();
    for (const m of Object.values(this.pickupModels)) m.geometry.dispose();
    this.fullBlock.geometry.dispose();
    this.emptyBlock.geometry.dispose();
    this.eyeMat.dispose();
    this.eyeHot.dispose();
    disposeObject(this.scene, false);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
