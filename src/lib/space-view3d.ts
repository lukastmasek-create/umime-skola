import * as THREE from "three";
import { CONFETTI_COLORS } from "./game-fx";
import { prefersReducedMotion } from "./motion";
import { GAME_HEIGHT, GAME_WIDTH, LANDING_Y, SHIP_Y, type PickupKind, type SpaceEngine, type SpaceView } from "./space-engine";
import { TERRAIN, buildAliens, buildAsteroid, buildMothership, buildPickups, buildShip, buildShipUpgrade, buildTerrain, LANE_COLORS, type VoxelModel } from "./space-voxels";
import { damp, disposeObject, watchActivity } from "./three-viewer";

// 3D pohled Obrany galaxie. Pravidla hry zůstávají v SpaceEngine (herní deska 640 × 420), tady se jen kreslí.
// Rychlost: žádná světla ani stíny (jsou zapečené v barvách), všechny malé kostky (střely, jiskry, bariéra)
// jdou jedním instancovaným voláním a obraz se kreslí v nízkém rozlišení s ostrými pixely. Texty odpovědí jsou HTML.

const UNIT = 20; // herních bodů na jednotku světa
const DEPTH = 0.9; // protažení desky do dálky
const CUBES = 1500;
const PARTICLES = 900;
const GROUND = -10;
const BIOMES = [
  { ground: "#8f7be0", fog: "#1b1046" },
  { ground: "#4fb3c4", fog: "#07283f" },
  { ground: "#d0788a", fog: "#34102f" },
  { ground: "#74b87f", fog: "#0c2c33" },
  { ground: "#c69a5b", fog: "#33182c" },
  { ground: "#6f8fe8", fog: "#0d1a4a" },
];
const BOSS_BIOME = { ground: "#d6566f", fog: "#2c0a26" };
const PICKUP_COLOR: Record<PickupKind, string> = { shield: "#5ab8ff", rapid: "#ffd24d", slow: "#7ee0b0" };

const worldX = (x: number) => (x - GAME_WIDTH / 2) / UNIT;
const worldZ = (y: number) => ((y - SHIP_Y) / UNIT) * DEPTH;

type Sign = { el: HTMLElement; text: HTMLElement; mark: HTMLElement; w: number; h: number; state: string };

export function createSpaceView3D(canvas: HTMLCanvasElement, overlay: HTMLElement | null): SpaceView {
  return new SpaceView3D(canvas, overlay);
}

class SpaceView3D implements SpaceView {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, GAME_WIDTH / GAME_HEIGHT, 1, 140);
  private readonly motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  private reduced = false;
  private activity: ReturnType<typeof watchActivity>;
  private observer: ResizeObserver;

  private models = buildAliens();
  private aliens: { group: THREE.Group; body: THREE.Mesh; mat: THREE.MeshBasicMaterial; eyes: THREE.Mesh[]; aim: number }[] = [];
  private eyeMat = new THREE.MeshBasicMaterial({ color: "#1a1233" });
  private eyeHot = new THREE.MeshBasicMaterial({ color: "#ff2244" });
  private ship = new THREE.Group();
  private guns: THREE.Mesh;
  private goldWings: THREE.Mesh;
  private mother: THREE.Mesh;
  private motherMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private motherModel: VoxelModel;
  private motherIn = 0;
  private motherFall = 0;
  private pickupModels = buildPickups();
  private pickups: THREE.Mesh[] = [];
  private terrain: THREE.Mesh[] = [];
  private terrainMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private asteroids: { mesh: THREE.Mesh; spin: number }[] = [];
  private fog = new THREE.Fog("#1b1046", 58, 108);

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
  private stars = Array.from({ length: 70 }, () => ({ x: (Math.random() - 0.5) * 60, y: -2 - Math.random() * 6, z: -60 + Math.random() * 75, s: 0.06 + Math.random() * 0.08 }));

  private signs: Sign[] = [];
  private floats: HTMLElement[] = [];
  private floatNext = 0;
  private power: HTMLElement | null = null;
  private banner: HTMLElement | null = null;
  private powerKey = "";
  private overlayState = "";

  private scroll = 0;
  private warp = 0;
  private shake = 0;
  private kick = 0;
  private slowmo = 0;
  private roll = 0;
  private bank = 0;
  private camX = 0;
  private groundColor = new THREE.Color(BIOMES[0].ground);
  private fogColor = new THREE.Color(BIOMES[0].fog);
  private cssW = 0;
  private cssH = 0;
  private quality = 0;
  private slowFrames = 0;
  private frames = 0;
  private skip = false;
  private readonly v = new THREE.Vector3();
  private readonly ray = new THREE.Raycaster();
  private readonly board = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly look = new THREE.Vector3();

  constructor(private canvas: HTMLCanvasElement, private overlay: HTMLElement | null) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(1);
    this.scene.fog = this.fog;
    this.scene.background = this.fogColor;
    const solid = new THREE.MeshBasicMaterial({ vertexColors: true });

    const eyeGeo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
      const body = new THREE.Mesh(this.models[i].frames[0].geometry, mat);
      const eyes = this.models[i].eyes.map((e) => {
        const eye = new THREE.Mesh(eyeGeo, this.eyeMat);
        eye.scale.set(e.size, e.size, 0.24);
        eye.position.set(e.x, e.y, e.z);
        group.add(eye);
        return eye;
      });
      group.add(body);
      group.visible = false;
      this.scene.add(group);
      this.aliens.push({ group, body, mat, eyes, aim: 0 });
    }

    this.ship.add(new THREE.Mesh(buildShip().geometry, solid));
    this.guns = new THREE.Mesh(buildShipUpgrade(1).geometry, solid);
    this.guns.position.set(0, 0.05, 0.2);
    this.goldWings = new THREE.Mesh(buildShipUpgrade(2).geometry, solid);
    this.goldWings.position.set(0, 0.1, 0.7);
    this.ship.add(this.guns, this.goldWings);
    this.scene.add(this.ship);

    this.motherModel = buildMothership();
    this.mother = new THREE.Mesh(this.motherModel.geometry, this.motherMat);
    this.mother.visible = false;
    this.scene.add(this.mother);

    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(this.pickupModels.shield.geometry, solid);
      mesh.visible = false;
      this.pickups.push(mesh);
      this.scene.add(mesh);
    }

    const land = buildTerrain();
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(land, this.terrainMat);
      mesh.position.y = GROUND;
      this.terrain.push(mesh);
      this.scene.add(mesh);
    }
    const rock = buildAsteroid();
    for (let i = 0; i < 7; i++) {
      const mesh = new THREE.Mesh(rock.geometry, solid);
      this.placeAsteroid(mesh, -60 + i * 11);
      this.asteroids.push({ mesh, spin: (Math.random() - 0.5) * 1.2 });
      this.scene.add(mesh);
    }

    // Kostka s pevně danými odstíny stěn; barvu dodá instance.
    const cube = new THREE.BoxGeometry(1, 1, 1);
    const shade = [0.78, 0.66, 1, 0.45, 0.9, 0.6];
    const col = new Float32Array(24 * 3);
    for (let i = 0; i < 24; i++) col.fill(shade[i >> 2], i * 3, i * 3 + 3);
    cube.setAttribute("color", new THREE.BufferAttribute(col, 3));
    this.cubes = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), CUBES);
    this.cubes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CUBES * 3), 3);
    this.cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cubes.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.cubes.frustumCulled = false;
    this.cubes.count = 0;
    this.cubeM = this.cubes.instanceMatrix.array as Float32Array;
    this.cubeC = this.cubes.instanceColor.array as Float32Array;
    this.scene.add(this.cubes);

    this.buildOverlay();
    this.activity = watchActivity(canvas);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    this.renderer.compile(this.scene, this.camera);
    canvas.style.imageRendering = "pixelated";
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
    const wide = 1 + this.warp * 0.2 * calm;
    // Šířka desky vyplní šířku obrazu při každém poměru stran; čtverec na telefonu má navíc místo nahoře i dole.
    const square = cam.aspect < 1.25;
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan((18.3 * wide) / 47 / cam.aspect));
    const sh = this.shake * calm;
    const x = this.camX * 0.1 * calm;
    this.look.set(x * 0.4 + Math.sin(time * 61) * sh * 0.5, Math.cos(time * 53) * sh * 0.4, square ? -7.8 : -6.9);
    cam.position.set(x + Math.sin(time * 47) * sh * 0.5, 36, 21 + this.kick * calm);
    cam.up.set(this.bank * 0.03 * calm, 1, 0);
    cam.lookAt(this.look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  toBoard(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2);
    this.ray.setFromCamera(ndc, this.camera);
    if (!this.ray.ray.intersectPlane(this.board, this.v)) return { x: GAME_WIDTH / 2, y: 0 };
    return { x: this.v.x * UNIT + GAME_WIDTH / 2, y: (this.v.z / DEPTH) * UNIT + SHIP_Y };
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
    this.banner = make("galaxy-boss", this.overlay);
    this.banner.textContent = "BOSS";
  }

  /** Texty se ukážou jen tehdy, když se všechny čtyři vejdou celé; jinak nesou cedule jen písmena. */
  private fitSigns() {
    if (!this.overlay || !this.cssW) return;
    const near = this.project(worldX(95), 0, worldZ(62)).x;
    const lane = this.project(worldX(245), 0, worldZ(62)).x - near;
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
    this.roll = 0;
    if (!sim.config.boss) this.motherIn = 0;
  }

  popText(text: string, color: string, x: number, y: number) {
    const el = this.floats[this.floatNext];
    if (!el) return;
    this.floatNext = (this.floatNext + 1) % this.floats.length;
    const at = this.project(worldX(x), 1, worldZ(y));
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
      const sp = this.reduced ? 1.5 : power * (0.5 + Math.random());
      this.spark(
        at.x + c.x * scale, at.y + c.y * scale, at.z + c.z * scale,
        (c.x / d) * sp + (Math.random() - 0.5) * 3, (c.y / d) * sp + Math.random() * power * 0.7, (c.z / d) * sp - Math.random() * power * 0.4,
        0.7 + Math.random() * 0.7, model.unit * scale * Math.min(2, Math.sqrt(step)) * 0.95, 16, c.color,
      );
    }
  }

  alienDown(i: number, cause: "correct" | "wrong" | "hint" | "landed") {
    const a = this.aliens[i];
    if (!a) return;
    this.shatter(this.models[i].frames[0], a.group.position, a.group.scale.x, cause === "correct" ? 260 : cause === "hint" ? 70 : 150, cause === "correct" ? 13 : 8);
    this.signs[i].state = cause;
    if (cause === "correct") {
      this.ring(a.group.position.x, a.group.position.z, "#7ee0b0");
      this.ring(a.group.position.x, a.group.position.z, "#ffffff", 0.6);
      this.warp = 1;
      this.shake = 0.7;
      this.slowmo = 0.28;
      this.roll = 1;
    } else if (cause !== "hint") this.shake = 0.8;
  }

  victory(sim: SpaceEngine) {
    if (sim.config.boss) {
      this.motherFall = 0.001;
      this.shake = 1.4;
    }
    const n = this.reduced ? 0 : sim.config.boss ? 160 : 70;
    for (let k = 0; k < n; k++)
      this.spark((Math.random() - 0.5) * 34, 5 + Math.random() * 9, -26 + Math.random() * 26, (Math.random() - 0.5) * 4, -1 - Math.random() * 3, 2 + Math.random() * 4,
        1.3 + Math.random() * 1.1, 0.22 + Math.random() * 0.2, 5, this.color(CONFETTI_COLORS[k % CONFETTI_COLORS.length]));
  }

  private ring(x: number, z: number, hex: string, speed = 1) {
    if (this.reduced) return;
    const c = this.color(hex);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      this.spark(x, 0, z, Math.cos(a) * 20 * speed, 0, Math.sin(a) * 20 * speed, 0.65, 0.5, 0, c);
    }
  }

  burst(x: number, y: number, hex: string, count: number) {
    const c = this.color(hex);
    const n = this.reduced ? Math.min(6, count) : count;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
      this.spark(worldX(x), 0.4, worldZ(y), Math.cos(a) * sp, Math.random() * 7, Math.sin(a) * sp, 0.4 + Math.random() * 0.4, 0.2 + Math.random() * 0.16, 14, k % 4 ? c : this.color("#ffffff"));
    }
  }

  shipHit(blocked: boolean) {
    this.shake = blocked ? 0.4 : 1.2;
  }

  fired() {
    this.kick = 0.35;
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

  private placeAsteroid(mesh: THREE.Mesh, z: number) {
    const side = Math.random() < 0.5 ? -1 : 1;
    mesh.position.set(side * (19 + Math.random() * 8), -6 + Math.random() * 3, z);
    mesh.scale.setScalar(0.5 + Math.random() * 0.7);
  }

  frame(sim: SpaceEngine, rawDt: number) {
    if (!this.activity.active()) return;
    // Při čtení otázky nebo vysvětlení stačí poloviční snímková frekvence (šetří baterii).
    const busy = sim.running || this.p.n > 0 || this.warp > 0.02 || sim.spawn < 1.2;
    this.skip = !busy && !this.skip;
    if (this.skip) return;
    let dt = busy ? rawDt : Math.min(0.05, rawDt * 2);
    this.watchSpeed(sim, rawDt);
    this.reduced = prefersReducedMotion(this.motionQuery);
    if (this.slowmo > 0) {
      this.slowmo -= dt;
      if (!this.reduced) dt *= 0.35;
    }
    const t = sim.time;
    this.warp = Math.max(0, this.warp - dt * 0.85);
    this.shake = damp(this.shake, 0, 6, dt);
    this.kick = damp(this.kick, 0, 14, dt);
    this.camX = damp(this.camX, worldX(sim.shipX), 5, dt);
    this.bank = damp(this.bank, Math.max(-1, Math.min(1, sim.shipVx / 420)), 10, dt);
    this.placeCamera(t);

    const speed = this.reduced ? 0 : 5 + this.warp * 60 + (sim.config.boss ? 4 : 0);
    this.updateWorld(sim, dt, speed);
    this.cubeN = 0;
    this.drawStars(dt, speed);
    this.drawAliens(sim, dt);
    this.drawShip(sim, dt);
    this.drawShots(sim);
    this.drawBarrier(sim);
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

  private updateWorld(sim: SpaceEngine, dt: number, speed: number) {
    const boss = !!sim.config.boss;
    const biome = boss ? BOSS_BIOME : BIOMES[(sim.config.round ?? 0) % BIOMES.length];
    const k = 1 - Math.exp(-1.6 * dt);
    this.groundColor.lerp(this.color(biome.ground), k);
    this.fogColor.lerp(this.color(biome.fog), k);
    this.terrainMat.color.copy(this.groundColor).multiplyScalar(0.62);
    this.fog.color.copy(this.fogColor);
    const length = TERRAIN.rows * TERRAIN.cell;
    this.scroll = (this.scroll + speed * dt) % length;
    this.terrain.forEach((m, i) => (m.position.z = this.scroll + 30 - (i + 1) * length));
    for (const a of this.asteroids) {
      a.mesh.position.z += speed * 1.6 * dt;
      if (!this.reduced) {
        a.mesh.rotation.x += a.spin * dt;
        a.mesh.rotation.y += a.spin * 0.7 * dt;
      }
      if (a.mesh.position.z > 16) this.placeAsteroid(a.mesh, -72);
    }

    // Mateřská loď se vznáší za vetřelci; po poslední správné odpovědi se rozpadne.
    this.motherIn = boss ? Math.min(1, this.motherIn + dt * 0.7) : 0;
    this.mother.visible = boss && this.motherFall < 1;
    if (this.mother.visible) {
      const e = this.reduced ? 1 : 1 - Math.pow(1 - this.motherIn, 3);
      this.mother.position.set(Math.sin(sim.time * 0.5) * (this.reduced ? 0 : 1.5), -4.5, -31 - (1 - e) * 34);
      this.mother.rotation.y = this.reduced ? 0 : Math.sin(sim.time * 0.4) * 0.06;
      if (this.motherFall > 0) {
        const before = Math.floor(this.motherFall * 7);
        this.motherFall += dt * 0.75;
        this.motherMat.color.setScalar(1 + (this.reduced ? 0 : Math.max(0, Math.sin(this.motherFall * 40)) * 0.8));
        if (Math.floor(this.motherFall * 7) !== before && !this.reduced) {
          this.shake = 0.7;
          const m = this.mother.position;
          for (let j = 0; j < 26; j++)
            this.spark(m.x + (Math.random() - 0.5) * 22, m.y + 3, m.z + Math.random() * 7, (Math.random() - 0.5) * 12, 4 + Math.random() * 9, Math.random() * 10, 0.8 + Math.random() * 0.5, 0.6, 14, this.color(j % 2 ? "#ffc933" : "#ff7a4d"));
        }
        if (this.motherFall >= 1) this.shatter(this.motherModel, this.mother.position, 1, 420, 20);
      } else this.motherMat.color.setScalar(1);
    }
  }

  private drawStars(dt: number, speed: number) {
    const c = this.color("#dfe6ff");
    const long = 1 + this.warp * 40 * (this.reduced ? 0 : 1);
    for (const s of this.stars) {
      s.z += speed * 2.2 * dt;
      if (s.z > 16) {
        s.z = -64;
        s.x = (Math.random() - 0.5) * 60;
      }
      this.cube(s.x, s.y, s.z, s.s, s.s, s.s * long, c, 0.55 + this.warp * 0.4);
    }
  }

  private drawAliens(sim: SpaceEngine, dt: number) {
    const t = sim.time;
    const beat = Math.floor(t * (sim.config.boss ? 4 : 2.6));
    const appear = this.reduced ? 1 : 1 - Math.pow(1 - Math.min(1, sim.spawn / 0.9), 3);
    const won = sim.result === "correct";
    for (let i = 0; i < 4; i++) {
      const view = this.aliens[i];
      const a = sim.aliens[i];
      const alive = !!a?.alive;
      view.group.visible = alive;
      if (!a || !alive) continue;
      const pos = sim.alienPos(a, i);
      const x = worldX(pos.x + a.w / 2);
      const model = this.models[i];
      view.aim = damp(view.aim, sim.aim === i ? 1 : 0, 14, dt);
      const charging = a.charge > 0;
      const hop = this.reduced ? 0 : Math.sin(t * 3 + i * 1.3) * 0.18;
      const flee = won && !this.reduced ? this.fleeTime(sim) : 0;
      view.group.position.set(x + flee * (i % 2 ? 14 : -14), 1.1 + hop + flee * 9, worldZ(pos.y + a.h / 2) - (1 - appear) * (34 + i * 7) - flee * 26);
      const size = (sim.config.boss ? 1.14 : 1.02) + view.aim * 0.1;
      view.group.scale.setScalar(size);
      // Postavy se zaklánějí ke kameře, aby jim byl vidět obličej.
      const spin = this.reduced ? 0 : (1 - appear) * 5 + flee * 6;
      view.group.rotation.set(i === 3 ? -0.18 : -0.62, spin + (this.reduced ? 0 : Math.sin(t * 1.4 + i) * 0.13), charging && !this.reduced ? Math.sin(t * 50) * 0.06 : 0);
      view.body.geometry = model.frames[this.reduced ? 0 : (beat + i) % 2].geometry;
      const pulse = charging ? 1.2 + Math.sin(t * 24) * 0.3 : 1 + view.aim * 0.16;
      view.mat.color.setRGB(pulse, charging ? 0.75 : pulse, charging ? 0.75 : pulse);
      const dir = Math.max(-1, Math.min(1, (worldX(sim.shipX) - x) / 9));
      const blink = !charging && (t * 0.8 + i * 1.7) % 4 > 3.86;
      view.eyes.forEach((eye, k) => {
        const e = model.eyes[k];
        const s = e.size * (charging ? 1.25 : 1);
        eye.position.set(e.x + dir * e.size * 0.42, e.y - (blink ? 0 : e.size * 0.12), e.z);
        eye.scale.set(blink ? s * 1.7 : s, blink ? 0.12 : s, 0.24);
        eye.material = charging ? this.eyeHot : this.eyeMat;
      });
      // Zaměřovací rohy kolem vetřelce, kterého loď právě trefí.
      if (view.aim > 0.05 && sim.running) {
        const c = this.color("#fff6c9");
        const r = 3.3 - view.aim * 0.35, z = view.group.position.z, y = -0.7;
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          this.cube(x + sx * (r - 0.4), y, z + sz * r * 0.8, 1.1 * view.aim, 0.22, 0.22, c);
          this.cube(x + sx * r, y, z + sz * (r * 0.8 - 0.4), 0.22, 0.22, 1.1 * view.aim, c);
        }
      }
    }
  }

  private fleeTime(sim: SpaceEngine) {
    const f = Math.max(0, sim.resultAge - 0.35);
    return f * f;
  }

  private drawShip(sim: SpaceEngine, dt: number) {
    const t = sim.time;
    const x = worldX(sim.shipX);
    const calm = this.reduced ? 0 : 1;
    this.roll = Math.max(0, this.roll - dt * 1.1);
    const e = this.roll > 0 ? 1 - Math.pow(this.roll, 2) : 0;
    this.ship.visible = !(sim.invuln > 0 && Math.floor(t * 14) % 2 === 0) || this.reduced;
    const lift = Math.sin(this.roll * Math.PI) * 1.4 * calm;
    this.ship.position.set(x, 0.4 + lift + Math.sin(t * 2.4) * 0.08 * calm, 0.2);
    this.ship.rotation.set(-0.08, -this.bank * 0.12, -this.bank * 0.5 * (calm || 0.4) + (this.roll > 0 ? e * Math.PI * 2 * calm : 0));
    this.guns.visible = sim.streak >= 2;
    this.goldWings.visible = sim.streak >= 4;

    // plameny motorů
    const long = (this.reduced ? 1 : 0.8 + Math.random() * 0.7) * (1 + this.warp * 2.2);
    for (const s of [-0.86, 0.86]) {
      const y = this.ship.position.y;
      this.cube(x + s, y, 2.5 + long * 0.35, 0.36, 0.36, 0.8 * long, this.color(sim.rapid > 0 ? "#ffd24d" : "#5fe3ff"));
      this.cube(x + s, y, 2.5 + long * 0.9, 0.2, 0.2, 0.7 * long, this.color("#ffffff"));
    }
    // Zlatý ukazatel nabití: šest kostek za lodí.
    const charge = 1 - sim.cooldown / sim.shotInterval;
    for (let k = 0; k < 6; k++) {
      const on = charge >= (k + 1) / 6 - 0.01;
      this.cube(x + (k - 2.5) * 0.62, -0.6, 3.9, 0.5, 0.24, 0.4, this.color(on ? "#ffc933" : "#39405f"));
    }
    if (sim.shield) {
      const c = this.color("#5ab8ff"), w = this.color("#d6f1ff");
      for (let k = 0; k < 22; k++) {
        const a = (k / 22) * Math.PI * 2 + t * 1.6 * calm;
        this.cube(x + Math.cos(a) * 3.1, 0.4 + Math.sin(a * 2 + t * 3 * calm) * 0.5, 0.3 + Math.sin(a) * 3.1, 0.36, 0.36, 0.36, k % 4 ? c : w, 1, a);
      }
    }
    // Paprsek zaměření: tečky od lodi k prvnímu vetřelci v dráze.
    if (sim.running) {
      const target = sim.aim >= 0 ? this.aliens[sim.aim].group.position.z + 2.4 : -26;
      const c = this.color(sim.aim >= 0 ? LANE_COLORS[sim.aim] : "#7f88b5");
      const off = this.reduced ? 0 : (t * 5) % 1.5;
      for (let z = -2.6 - off; z > target; z -= 1.5) this.cube(x, -0.4, z, 0.2, 0.2, 0.6, c, 0.95);
    }
  }

  private drawShots(sim: SpaceEngine) {
    const t = sim.time;
    const hot = this.color("#fff7b0"), gold = this.color("#ffc933"), mint = this.color("#7ee0b0");
    for (const b of sim.bullets) {
      const x = worldX(b.x), z = worldZ(b.y);
      this.cube(x, 0.4, z, 0.34, 0.34, 1.7, hot);
      this.cube(x, 0.4, z + 1.5, 0.22, 0.22, 1.5, gold);
      if (sim.streak >= 2) for (const s of [-1, 1]) this.cube(x + s * 1.05, 0.3, z + 0.7, 0.22, 0.22, 1.5, mint);
      if (sim.streak >= 4) for (const s of [-1, 1]) this.cube(x + s * 1.9, 0.3, z + 1.4, 0.26, 0.26, 1.7, gold);
    }
    const red = this.color("#ff3d5a"), pink = this.color("#ffd1d8");
    for (const b of sim.bolts) {
      const x = worldX(b.x), z = worldZ(b.y);
      this.cube(x, 0.4, z, 0.85, 0.85, 0.85, red, 1, this.reduced ? 0.7 : t * 9);
      this.cube(x, 0.9, z, 0.4, 0.4, 0.4, pink);
      this.cube(x, 0.4, z - 1.1, 0.4, 0.4, 0.9, red, 0.7);
      // Tečkovaná stopa napoví, kam střela dopadne.
      for (let y = b.y + 26; y < SHIP_Y; y += 22) this.cube(x, -0.6, worldZ(y), 0.34, 0.1, 0.34, red, 0.75);
    }
    for (let i = 0; i < 4; i++) {
      const a = sim.aliens[i];
      if (!a?.alive || a.charge <= 0) continue;
      const pos = sim.alienPos(a, i);
      const x = worldX(pos.x + a.w / 2);
      for (let y = pos.y + a.h + 6; y < SHIP_Y; y += 22) this.cube(x, -0.6, worldZ(y), 0.34, 0.1, 0.34, red, 0.45 + 0.4 * Math.abs(Math.sin(t * 12)));
    }
    this.pickups.forEach((mesh, i) => {
      const p = sim.pickups[i];
      mesh.visible = !!p;
      if (!p) return;
      mesh.geometry = this.pickupModels[p.kind].geometry;
      mesh.position.set(worldX(p.x), 0.7, worldZ(p.y));
      mesh.rotation.set(-0.7, this.reduced ? 0 : Math.sin(p.t * 3) * 0.7, 0);
      const c = this.color(PICKUP_COLOR[p.kind]);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + (this.reduced ? 0 : p.t * 2.4);
        this.cube(mesh.position.x + Math.cos(a) * 1.8, 0, mesh.position.z + Math.sin(a) * 1.8, 0.26, 0.26, 0.26, c);
      }
    });
  }

  /** Obranná bariéra: hranice, za kterou se správný vetřelec nesmí dostat. */
  private drawBarrier(sim: SpaceEngine) {
    const z = worldZ(LANDING_Y);
    const danger = sim.danger;
    const beam = danger > 0 && (this.reduced || Math.sin(sim.time * 10) > -0.2) ? this.color("#ff5d73") : this.color("#5fd6c4");
    for (let k = 0; k < 23; k++) {
      const x = (k - 11) * 1.55;
      const wave = this.reduced ? 0.8 : 0.65 + 0.35 * Math.sin(sim.time * 4 + k * 0.7);
      this.cube(x, -1.1, z, 0.95, 0.26, 0.26, beam, wave);
    }
    for (const s of [-1, 1]) {
      this.cube(s * 17.6, -1, z, 0.9, 1.6, 0.9, this.color("#5b6a9c"));
      this.cube(s * 17.6, 0.1, z, 0.6, 0.6, 0.6, beam);
    }
  }

  private drawParticles(dt: number) {
    const p = this.p;
    const c = this.colors.get("tmp") ?? new THREE.Color();
    this.colors.set("tmp", c);
    for (let i = 0; i < p.n; i++) {
      p.life[i] -= dt;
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
      const at = this.project(worldX(pos.x + a.w / 2), 2.4, worldZ(pos.y + a.h / 2) - 2.1);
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
    this.eyeMat.dispose();
    this.eyeHot.dispose();
    disposeObject(this.scene, false);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
