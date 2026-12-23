import { canvasFontFamily } from "./canvas-font";
import { CONFETTI_COLORS, drawFloatTexts, drawVoxelCube, sfx, stepFloatTexts, type FloatText } from "./game-fx";
import { observeGameCanvas } from "./game-canvas";
import { Sprites } from "./sprites";

const ALIEN_TYPES = ["kyklop", "krab", "chobotnice", "ufo"];

export type EngineCallbacks = {
  onHit: (index: number, correct: boolean) => void;
  onMiss: () => void;
  // Hráče zasáhla nepřátelská střela (neukončuje otázku, jen ubírá život).
  onDamage?: () => void;
  // Hra si sama vyžádá otázku (Hledání min: hráč vybral políčko).
  onPick?: (cell: number) => void;
};

export type EngineConfig = {
  fireCooldown: number;
  alienSpeedFactor: number;
  // Násobek času na otázku podle obtížnosti (1 = základní čas hry).
  timeFactor?: number;
  // Pořadí otázky v kole od 0; s ním roste rychlost a od 3. otázky začnou vetřelci střílet.
  round?: number;
  // Poslední otázka kola: rychlejší vetřelci, červená aura a častější střelba.
  boss?: boolean;
  // Celé texty odpovědí; 3D pohled je ukazuje na cedulích nad vetřelci.
  answers?: readonly string[];
};

// Kreslení je oddělené od pravidel: 3D pohled se načítá zvlášť a bez WebGL kreslí engine sám ve 2D.
export type SpaceView = {
  jumped(air: boolean): void;
  landed(): void;
  coin(x: number, y: number): void;
  bumped(index: number): void;
  frame(sim: SpaceEngine, dt: number): void;
  load(sim: SpaceEngine): void;
  alienDown(index: number, cause: "correct" | "wrong" | "hint" | "landed"): void;
  victory(sim: SpaceEngine): void;
  burst(x: number, y: number, color: string, count: number): void;
  shipHit(blocked: boolean): void;
  fired(): void;
  popText(text: string, color: string, x: number, y: number): void;
  toBoard(clientX: number, clientY: number): { x: number; y: number };
  dispose(): void;
};

type Alien = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  correct: boolean;
  alive: boolean;
  color: string;
  charge: number;
};
type Bullet = { x: number; y: number };
type Bolt = { x: number; y: number; vy: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size?: number; fall?: boolean };
type Ring = { x: number; y: number; r: number; life: number; color: string };
export type PickupKind = "shield" | "rapid" | "slow";
type Pickup = { x: number; y: number; kind: PickupKind; t: number };

type Coin = { x: number; y: number; taken: boolean };
type Block = { x: number; y: number; full: boolean; bump: number };

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 420;
export const SPACE_FIRE_COOLDOWN = 0.65;

const ALIEN_STYLES = [
  { body: "#4fa8ff", dark: "#2467c9" },
  { body: "#ff8f52", dark: "#c9552a" },
  { body: "#ffd23f", dark: "#d1902a" },
  { body: "#c98bff", dark: "#8a49d6" },
];
export const LANDING_Y = GAME_HEIGHT - 70;
export const SHIP_Y = GAME_HEIGHT - 36;
// Plošinovka: hrdina stojí na zemi (SHIP_Y je jeho střed), skáče a může vyběhnout na tři ostrůvky.
export const GROUND_Y = 410;
export const PLATFORMS = [
  { x0: 26, x1: 146, up: 62 },
  { x0: 252, x1: 388, up: 118 },
  { x0: 494, x1: 614, up: 62 },
] as const;
export const COINS_FOR_PRIZE = 10;
const GRAVITY = 1150;
const JUMP = 470;
const BLOCK_X = [198, 442];
const BLOCK_Y = 246;
const BLOCK_HALF = 14;
const COIN_SPOTS = [[52, 86], [86, 96], [120, 86], [294, 152], [346, 152], [520, 86], [554, 96], [588, 86]];
const PICKUP_ICONS: Record<PickupKind, string> = { shield: "🛡️", rapid: "⚡", slow: "🐌" };
const PICKUP_COLORS: Record<PickupKind, string> = { shield: "#5ab8ff", rapid: "#ffd24d", slow: "#7ee0b0" };

export class SpaceEngine {
  private sp = new Sprites("space");
  private ctx: CanvasRenderingContext2D | null = null;
  private canvasSize: ReturnType<typeof observeGameCanvas> | null = null;
  private view: SpaceView | null = null;
  private destroyed = false;
  // Vetřelec v dráze střely (−1 = nikdo), série správných odpovědí a výsledek otázky pro 3D pohled.
  aim = -1;
  streak = 0;
  result: "correct" | null = null;
  resultAge = 0;
  // Vybraná odpověď: loď k ní sama doletí a vystřelí.
  private lock = -1;
  private press: { lane: number; at: number } | null = null;
  private raf = 0;
  private last = 0;
  running = false;
  shipX = GAME_WIDTH / 2;
  shipVx = 0;
  // Výška nad zemí a svislá rychlost (kladná nahoru); `air` = zbývající skok ve vzduchu s raketovým batohem.
  jump = 0;
  jumpV = 0;
  grounded = true;
  private air = 1;
  private jumpWish = 0;
  coins: Coin[] = [];
  coinCount = 0;
  blocks: Block[] = BLOCK_X.map((x) => ({ x, y: BLOCK_Y, full: true, bump: 0 }));
  private pressY = 0;
  private input = { left: false, right: false, fire: false };
  private pointerTarget: number | null = null;
  private pointerFire = false;
  cooldown = 0;
  shotInterval = SPACE_FIRE_COOLDOWN;
  aliens: Alien[] = [];
  bullets: Bullet[] = [];
  bolts: Bolt[] = [];
  pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private rings: Ring[] = [];
  private texts: FloatText[] = [];
  private layers = [
    { speed: 6, size: 1, alpha: 0.35, stars: this.makeStars(40) },
    { speed: 14, size: 1.5, alpha: 0.55, stars: this.makeStars(26) },
    { speed: 30, size: 2, alpha: 0.8, stars: this.makeStars(12) },
  ];
  private swayT = 0;
  time = 0;
  spawn = 1;
  private descent = 0;
  config: EngineConfig = { fireCooldown: SPACE_FIRE_COOLDOWN, alienSpeedFactor: 1 };
  flash = { color: "#ffffff", a: 0 };
  private muzzle = 0;
  invuln = 0;
  shield = false;
  rapid = 0;
  slow = 0;
  private boltTimer = 3;
  banner = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private cb: EngineCallbacks,
    overlay: HTMLElement | null = null,
  ) {
    void this.openView(overlay);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.clearInput);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onTap);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("lostpointercapture", this.onPointerUp);
    this.raf = requestAnimationFrame(this.tick);
  }

  private async openView(overlay: HTMLElement | null) {
    try {
      const { createSpaceView3D } = await import("./space-view3d");
      if (this.destroyed) return;
      this.view = createSpaceView3D(this.canvas, overlay);
      this.canvas.dataset.view = "3d";
      this.view.load(this);
    } catch {
      // Bez WebGL (nebo když se 3D nenačte) zůstává původní 2D vzhled se stejnými pravidly.
      if (this.destroyed) return;
      this.view = null;
      this.ctx = this.canvas.getContext("2d");
      this.canvasSize = observeGameCanvas(this.canvas, GAME_WIDTH, GAME_HEIGHT);
      this.canvas.dataset.view = "2d";
    }
  }

  private makeStars(n: number) {
    return Array.from({ length: n }, () => ({ x: Math.random() * GAME_WIDTH, y: Math.random() * GAME_HEIGHT }));
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.destroyed = true;
    this.view?.dispose();
    this.canvasSize?.disconnect();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.clearInput);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onTap);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("lostpointercapture", this.onPointerUp);
  }

  setRunning(running: boolean) {
    this.running = running;
    if (!running) this.clearInput();
  }

  private clearInput = () => {
    this.input = { left: false, right: false, fire: false };
    this.lock = -1;
    this.press = null;
    this.onPointerUp();
  };

  setInput({ up, ...partial }: Partial<typeof this.input> & { up?: boolean; down?: boolean }) {
    if (!this.running) return;
    if (up) this.jumpWish = 0.14;
    if (partial.left || partial.right || partial.fire) this.lock = -1;
    this.input = { ...this.input, ...partial };
  }

  // Výběr odpovědi klepnutím nebo klávesou 1–4. Během odpočtu se zapamatuje a loď vyrazí hned po startu.
  lockTarget(index: number) {
    if (!this.aliens[index]?.alive || this.result) return;
    this.lock = index;
    sfx("tick");
  }

  // 0 = klid, 1 = správný vetřelec je těsně u bariéry.
  get danger() {
    const y = 24 + this.descent + 76;
    return this.aliens.some((a) => a.alive) ? Math.max(0, Math.min(1, (y - (LANDING_Y - 70)) / 70)) : 0;
  }

  popText(text: string, color = "#ffe066", x = this.shipX, y = SHIP_Y - this.jump - 55) {
    if (this.view) return this.view.popText(text, color, x, y);
    this.texts.push({ x, y, text, color, life: 1.1 });
  }

  // Nápověda 50:50: špatní mimozemšťané zmizí.
  setHint(eliminated: number[]) {
    for (const i of eliminated) {
      const a = this.aliens[i];
      if (!a || !a.alive || a.correct) continue;
      a.alive = false;
      const p = this.alienPos(a, i);
      if (this.view) this.view.alienDown(i, "hint");
      else this.burst(p.x + a.w / 2, p.y + a.h / 2, a.color, 14);
    }
    sfx("pickup");
  }

  loadQuestion(options: string[], correctIndex: number, config: EngineConfig) {
    this.config = config;
    this.bullets = [];
    this.bolts = [];
    this.pickups = [];
    this.cooldown = 0;
    this.descent = 0;
    this.swayT = 0;
    this.spawn = 0;
    this.invuln = 0;
    this.aim = -1;
    this.lock = -1;
    this.result = null;
    this.resultAge = 0;
    if ((config.round ?? 0) === 0) {
      this.streak = 0;
      this.coinCount = 0;
      this.shield = false;
      this.rapid = this.slow = 0;
    }
    this.boltTimer = config.boss ? 2 : 3.2;
    this.coins = options.length ? COIN_SPOTS.map(([x, up]) => ({ x, y: SHIP_Y - up, taken: false })) : [];
    for (const b of this.blocks) b.full = true;
    this.banner = config.boss ? 1.8 : 0;
    if (config.boss && options.length > 0) sfx("boss");
    const count = options.length;
    const slot = (GAME_WIDTH - 40) / Math.max(1, count);
    const w = slot - 14;
    this.aliens = options.map((label, i) => ({
      x: 20 + i * slot + (slot - w) / 2,
      y: 24,
      w,
      h: 76,
      label,
      correct: i === correctIndex,
      alive: true,
      color: ALIEN_STYLES[i % ALIEN_STYLES.length].body,
      charge: 0,
    }));
    this.view?.load(this);
  }

  // Bod na obrazovce → herní deska (ve 3D přes kameru).
  private boardPoint(e: PointerEvent) {
    if (this.view) return this.view.toBoard(e.clientX, e.clientY);
    const rect = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * GAME_WIDTH, y: ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT };
  }

  // Cedule visí nad vetřelcem, proto se nahoře bere celý sloupec.
  private laneAt(x: number, y: number) {
    return this.aliens.findIndex((a, i) => {
      const p = this.alienPos(a, i);
      return a.alive && x >= p.x - 6 && x <= p.x + a.w + 6 && y <= p.y + a.h + 14;
    });
  }

  private onPointerDown = (e: PointerEvent) => {
    const p = this.boardPoint(e);
    const lane = this.laneAt(p.x, p.y);
    if (!this.running) {
      if (lane >= 0 && this.aliens.length && this.config.answers) this.lockTarget(lane);
      return;
    }
    this.canvas.setPointerCapture?.(e.pointerId);
    this.lock = -1;
    this.press = { lane, at: e.timeStamp };
    this.pressY = e.clientY;
    this.pointerTarget = p.x;
    this.pointerFire = true;
    e.preventDefault();
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.pointerFire) return;
    // Švihnutí nahoru je skok.
    if (this.pressY - e.clientY > 34) {
      this.jumpWish = 0.14;
      this.press = null;
      this.pressY = e.clientY;
    } else if (e.clientY > this.pressY) this.pressY = e.clientY;
    this.pointerTarget = this.boardPoint(e).x;
  };

  private onPointerUp = () => {
    this.pointerTarget = null;
    this.pointerFire = false;
  };

  // Krátké klepnutí na vetřelce = vybraná odpověď; loď dokončí let i po zvednutí prstu.
  private onTap = (e: PointerEvent) => {
    const press = this.press;
    this.onPointerUp();
    this.press = null;
    if (press && press.lane >= 0 && e.timeStamp - press.at < 350) this.lockTarget(press.lane);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const digit = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
    if (digit && this.config.answers && !e.repeat && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey &&
        !(e.target instanceof Element && e.target.closest("input, select, textarea, [contenteditable]"))) {
      this.lockTarget(Number(digit[1]) - 1);
      return;
    }
    if (!this.running || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target instanceof Element && e.target.closest("button, a[href], input, select, textarea, summary, [contenteditable]")) return;
    if (e.code === "ArrowUp" || e.code === "KeyW") {
      if (!e.repeat) this.jumpWish = 0.14;
      e.preventDefault();
      return;
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") this.input.left = true;
    else if (e.code === "ArrowRight" || e.code === "KeyD") this.input.right = true;
    else if (e.code === "Space") this.input.fire = true;
    else return;
    this.lock = -1;
    e.preventDefault();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") this.input.left = false;
    else if (e.code === "ArrowRight" || e.code === "KeyD") this.input.right = false;
    else if (e.code === "Space") this.input.fire = false;
  };

  private tick = (t: number) => {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0);
    this.last = t;
    // Dokud se 3D pohled načítá, hra čeká.
    if (this.view || this.ctx) {
      this.update(dt);
      if (this.view) this.view.frame(this, dt);
      else this.draw();
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private burst(x: number, y: number, color: string, count = 18) {
    if (this.view) return this.view.burst(x, y, color, count);
    this.rings.push({ x, y, r: 8, life: 1, color });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 160;
      this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.5, color, size: 3 + Math.random() * 3 });
    }
  }

  // Správná odpověď: shora se snese déšť barevných voxelových konfet.
  private celebrate(n = 34) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: Math.random() * GAME_WIDTH,
        y: -10 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 60,
        vy: 50 + Math.random() * 80,
        life: 1.2 + Math.random() * 0.6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 4 + Math.random() * 3,
        fall: true,
      });
    }
    if (this.particles.length > 300) this.particles.splice(0, this.particles.length - 300);
  }

  // Pohyb vetřelce v rámci vlny. Vzorec se mění podle pořadí otázky, ať se kolo neopakuje.
  private offset(i: number): { dx: number; dy: number } {
    const round = this.config.round ?? 0;
    const pattern = (round + (this.config.boss ? 1 : 0)) % 4;
    const t = this.swayT;
    const k = this.config.boss ? 1.3 : 1;
    switch (pattern) {
      // Sousedé se vodorovně hýbou skoro stejně, aby se cedule s odpověďmi nepřekrývaly.
      case 1:
        return { dx: Math.sin(t * 1.3) * 22 * k, dy: Math.sin(t * 1.3 + i * 1.7) * 8 };
      case 2:
        return { dx: Math.sin(t) * 18 * k, dy: Math.sin(t * 1.7 + i) * 14 };
      case 3:
        return { dx: Math.sin(t * 0.9) * 16 + (i % 2 ? 1 : -1) * Math.sin(t * 0.9) * 5 * k, dy: Math.sin(t * 2.2 + i * 2) * 6 };
      default:
        return { dx: Math.sin(t) * 12 * k, dy: 0 };
    }
  }

  alienPos(a: Alien, i: number) {
    const o = this.offset(i);
    return { x: a.x + o.dx, y: a.y + o.dy };
  }

  private hop(dt: number) {
    this.jumpWish -= dt;
    if (this.jumpWish > 0 && (this.grounded || this.air > 0)) {
      const air = !this.grounded;
      if (air) this.air--;
      this.jumpV = air ? JUMP * 0.88 : JUMP;
      this.grounded = false;
      this.jumpWish = 0;
      this.view?.jumped(air);
      sfx("jump");
    }
    const before = this.jump;
    const over = (p: (typeof PLATFORMS)[number]) => this.shipX > p.x0 - 10 && this.shipX < p.x1 + 10;
    if (this.grounded && before > 0 && !PLATFORMS.some((p) => p.up === before && over(p))) this.grounded = false;
    if (!this.grounded) {
      this.jumpV -= GRAVITY * dt;
      this.jump += this.jumpV * dt;
      // Ostrůvky jsou jednosměrné: zdola se proskočí, shora se na nich přistane.
      const floor = this.jumpV <= 0 ? Math.max(0, ...PLATFORMS.filter((p) => over(p) && before >= p.up - 0.01).map((p) => p.up)) : 0;
      if (this.jumpV <= 0 && this.jump <= floor) {
        this.jump = floor;
        this.jumpV = 0;
        this.grounded = true;
        this.air = 1;
        this.view?.landed();
        sfx("land");
      }
    }
    const y = SHIP_Y - this.jump;
    this.blocks.forEach((b, i) => {
      b.bump = Math.max(0, b.bump - dt * 4);
      const head = y - 26, low = b.y + BLOCK_HALF;
      if (this.jumpV > 0 && head <= low && head > b.y - BLOCK_HALF - 14 && Math.abs(this.shipX - b.x) < 30) {
        this.jumpV = -60;
        this.openBlock(i);
      }
    });
    for (const c of this.coins) {
      if (c.taken || Math.abs(c.x - this.shipX) > 26 || Math.abs(c.y - y) > 36) continue;
      c.taken = true;
      this.addCoins(1, c.x, c.y);
    }
  }

  private addCoins(n: number, x: number, y: number) {
    this.coinCount += n;
    this.view?.coin(x, y);
    sfx("coin");
    if (this.coinCount < COINS_FOR_PRIZE) return;
    // Deset mincí = štít (nebo rychlá střelba, když už štít svítí).
    this.coinCount -= COINS_FOR_PRIZE;
    if (this.shield) this.rapid = 6;
    else this.shield = true;
    this.popText(this.rapid === 6 ? PICKUP_ICONS.rapid : PICKUP_ICONS.shield, "#ffd24d", this.shipX, SHIP_Y - this.jump - 50);
    sfx("pickup");
  }

  // Blok „?“ se otevře nárazem hlavy i střelou: vypadne bonus, nebo mince.
  private openBlock(i: number) {
    const b = this.blocks[i];
    b.bump = 1;
    this.view?.bumped(i);
    if (!b.full) return;
    b.full = false;
    if (Math.random() < 0.5) this.addCoins(3, b.x, b.y - 24);
    else {
      const kinds: PickupKind[] = ["shield", "rapid", "slow"];
      this.pickups.push({ x: b.x, y: b.y + 22, kind: kinds[Math.floor(Math.random() * 3)], t: 0 });
      sfx("stomp");
    }
  }

  private collect(p: Pickup) {
    this.popText(PICKUP_ICONS[p.kind], PICKUP_COLORS[p.kind], p.x, Math.min(p.y, SHIP_Y - 50));
    this.burst(p.x, p.y, PICKUP_COLORS[p.kind], 12);
    p.y = GAME_HEIGHT + 50;
    if (p.kind === "shield") this.shield = true;
    if (p.kind === "rapid") this.rapid = 6;
    if (p.kind === "slow") this.slow = 6;
    sfx("pickup");
  }

  private damage() {
    if (this.invuln > 0) return;
    if (this.shield) {
      this.shield = false;
      this.invuln = 0.8;
      this.view?.shipHit(true);
      this.popText("🛡️", "#5ab8ff");
      this.burst(this.shipX, SHIP_Y - this.jump, "#5ab8ff", 14);
      sfx("pickup");
      return;
    }
    this.invuln = 1.5;
    this.streak = 0;
    this.view?.shipHit(false);
    this.flash = { color: "#ff3355", a: 0.35 };
    this.burst(this.shipX, SHIP_Y - this.jump, "#ff5d73", 22);
    sfx("damage");
    this.cb.onDamage?.();
  }

  private update(dt: number) {
    this.time += dt;
    this.spawn += dt;
    // Dopad z výskoku doběhne i po skončení otázky.
    if (!this.running && !this.grounded) this.hop(dt);
    this.flash.a = Math.max(0, this.flash.a - dt * 1.6);
    this.muzzle = Math.max(0, this.muzzle - dt * 12);
    this.banner = Math.max(0, this.banner - dt);
    this.texts = stepFloatTexts(this.texts, dt);
    this.rings = this.rings.filter((r) => {
      r.life -= dt * 1.8;
      r.r += 170 * dt;
      return r.life > 0;
    });
    for (const layer of this.layers) {
      for (const s of layer.stars) {
        s.y += layer.speed * dt;
        if (s.y > GAME_HEIGHT) {
          s.y = 0;
          s.x = Math.random() * GAME_WIDTH;
        }
      }
    }
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.fall) p.vx += Math.sin(p.life * 7 + (p.size ?? 0)) * 30 * dt;
      return p.life > 0;
    });

    if (this.result) this.resultAge += dt;

    if (!this.running) return;

    // --- loď: plynulé zrychlení a brzdění, ovládání klávesnicí i tažením prstu ---
    const dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    let targetVx = dir * 400;
    if (this.pointerTarget !== null) {
      const dx = this.pointerTarget - this.shipX;
      targetVx = Math.abs(dx) < 4 ? 0 : Math.max(-620, Math.min(620, dx * 9));
    }
    // Vybraná odpověď: doletět pod vetřelce a teprve pak vystřelit.
    let lockFire = false;
    const locked = this.aliens[this.lock];
    if (!locked?.alive) this.lock = -1;
    else {
      const dx = this.alienPos(locked, this.lock).x + locked.w / 2 - this.shipX;
      targetVx = Math.max(-760, Math.min(760, dx * 11));
      lockFire = Math.abs(dx) < 20;
    }
    this.shipVx += (targetVx - this.shipVx) * Math.min(1, 14 * dt);
    this.shipX = Math.max(24, Math.min(GAME_WIDTH - 24, this.shipX + this.shipVx * dt));
    this.hop(dt);

    this.invuln = Math.max(0, this.invuln - dt);
    this.rapid = Math.max(0, this.rapid - dt);
    this.slow = Math.max(0, this.slow - dt);

    this.cooldown = Math.max(0, this.cooldown - dt);
    // Při tažení prstem se střílí až na místě, aby loď cestou netrefila jinou odpověď.
    const arrived = this.pointerTarget === null || Math.abs(this.pointerTarget - this.shipX) < 16;
    if ((this.input.fire || (this.pointerFire && arrived) || lockFire) && this.cooldown <= 0) {
      this.view?.fired();
      this.bullets.push({ x: this.shipX, y: SHIP_Y - 18 - this.jump });
      this.shotInterval = this.config.fireCooldown * (this.rapid > 0 ? 0.45 : 1);
      this.cooldown = this.shotInterval;
      this.muzzle = 1;
      sfx("shoot");
    }

    // --- vetřelci ---
    const round = this.config.round ?? 0;
    const speed = 14 + Math.min(round, 6) * 1.6;
    const slowFactor = this.slow > 0 ? 0.5 : 1;
    this.swayT += dt * (this.config.boss ? 1.5 : 1.1) * slowFactor;
    this.descent += speed * (this.config.boss ? 1.25 : 1) * this.config.alienSpeedFactor * slowFactor * dt;

    for (let i = 0; i < this.aliens.length; i++) {
      const a = this.aliens[i];
      if (!a.alive) continue;
      a.y = 24 + this.descent;
      if (a.y + a.h >= LANDING_Y) {
        a.alive = false;
        this.view?.alienDown(i, "landed");
        if (a.correct) {
          this.streak = 0;
          this.setRunning(false);
          this.flash = { color: "#ff3355", a: 0.4 };
          this.burst(a.x + a.w / 2, a.y + a.h / 2, "#ff5d73");
          sfx("miss");
          this.cb.onMiss();
          return;
        }
      }
      if (a.charge > 0) {
        a.charge -= dt;
        if (a.charge <= 0) {
          const p = this.alienPos(a, i);
          this.bolts.push({ x: p.x + a.w / 2, y: p.y + a.h - 6, vy: 150 + round * 12 + (this.config.boss ? 40 : 0) });
        }
      }
    }

    // nepřátelské střely od 4. otázky (kolo začíná klidně, pak se přitvrdí)
    if (round >= 3 || this.config.boss) {
      this.boltTimer -= dt;
      if (this.boltTimer <= 0 && this.spawn > 1.2) {
        const wrong = this.aliens.filter((a) => a.alive && !a.correct && a.charge <= 0);
        const pool = wrong.length > 0 ? wrong : this.aliens.filter((a) => a.alive && a.charge <= 0);
        if (pool.length > 0) pool[Math.floor(Math.random() * pool.length)].charge = 0.5;
        const base = this.config.boss ? 1.5 : 2.8 - Math.min(round, 6) * 0.2;
        this.boltTimer = base + Math.random() * base * 0.7;
      }
    }

    for (const b of this.bolts) b.y += b.vy * dt;
    for (const b of this.bolts) {
      if (Math.abs(b.y - (SHIP_Y - this.jump)) < 22 && Math.abs(b.x - this.shipX) < 18) {
        b.y = GAME_HEIGHT + 50;
        this.damage();
      }
    }
    this.bolts = this.bolts.filter((b) => {
      if (b.y < GROUND_Y - 4) return true;
      if (b.y < GAME_HEIGHT + 20) this.burst(b.x, GROUND_Y - 6, "#ff9d4d", 8);
      return false;
    });

    // --- bonusy ---
    for (const p of this.pickups) {
      p.t += dt;
      p.y = Math.min(SHIP_Y + 6, p.y + 110 * dt);
      if (Math.abs(p.x - this.shipX) < 30 && Math.abs(p.y - (SHIP_Y - this.jump)) < 38) {
        this.collect(p);
      }
    }
    this.pickups = this.pickups.filter((p) => p.y < GAME_HEIGHT + 20 && p.t < 10);

    this.aim = this.aliens.findIndex((a, i) => {
      if (!a.alive) return false;
      const p = this.alienPos(a, i);
      return this.shipX >= p.x && this.shipX <= p.x + a.w;
    });

    // --- střely hráče ---
    for (const b of this.bullets) b.y -= 640 * dt;
    this.bullets = this.bullets.filter((b) => b.y > -10);

    // střela může sestřelit i nepřátelskou střelu
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      const hit = this.bolts.findIndex((o) => Math.abs(o.x - b.x) < 9 && Math.abs(o.y - b.y) < 14);
      if (hit === -1) continue;
      this.burst(this.bolts[hit].x, this.bolts[hit].y, "#ff9eb0", 8);
      this.bolts.splice(hit, 1);
      this.bullets.splice(bi, 1);
    }

    // střela otevře i blok „?“
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      const hit = this.blocks.findIndex((o) => o.full && Math.abs(o.x - b.x) < BLOCK_HALF + 3 && Math.abs(o.y - b.y) < BLOCK_HALF + 6);
      if (hit === -1) continue;
      this.openBlock(hit);
      this.bullets.splice(bi, 1);
    }

    // bonus jde sebrat i zásahem
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      const hit = this.pickups.find((o) => o.y > 0 && o.y < GAME_HEIGHT && Math.abs(o.x - b.x) < 24 && Math.abs(o.y - b.y) < 20);
      if (!hit) continue;
      this.collect(hit);
      this.bullets.splice(bi, 1);
    }

    for (let bi = this.bullets.length - 1; bi >= 0 && this.spawn >= 0.5; bi--) {
      const b = this.bullets[bi];
      const idx = this.aliens.findIndex((a, i) => {
        if (!a.alive) return false;
        const p = this.alienPos(a, i);
        return b.x >= p.x && b.x <= p.x + a.w && b.y >= p.y && b.y <= p.y + a.h;
      });
      if (idx === -1) continue;
      const a = this.aliens[idx];
      const p = this.alienPos(a, idx);
      a.alive = false;
      this.bullets.splice(bi, 1);
      if (this.view) this.view.alienDown(idx, a.correct ? "correct" : "wrong");
      else this.burst(p.x + a.w / 2, p.y + a.h / 2, a.color, a.correct ? 30 : 18);
      if (a.correct) {
        this.streak++;
        this.result = "correct";
        this.resultAge = 0;
        this.bullets = [];
        this.bolts = [];
        this.setRunning(false);
        this.flash = { color: "#7ee0b0", a: 0.22 };
        if (this.view) this.view.victory(this);
        else this.celebrate();
        sfx("correct");
      } else {
        this.streak = 0;
        this.flash = { color: "#ff3355", a: 0.25 };
        sfx("wrong");
      }
      this.cb.onHit(idx, a.correct);
      if (!this.running) return;
    }
  }

  private drawAlien(a: Alien, i: number) {
    const ctx = this.ctx!;
    const t = this.time;
    const style = ALIEN_STYLES[i % ALIEN_STYLES.length];
    const pos = this.alienPos(a, i);
    const x = pos.x;
    const appear = Math.min(1, this.spawn / 0.5);
    const eased = 1 - Math.pow(1 - appear, 3);
    const y = pos.y + Math.sin(t * 3 + i * 1.3) * 2.5 - (1 - eased) * 50;
    const cx = x + a.w / 2;
    const blink = (t * 0.8 + i * 1.7) % 4 > 3.85;
    const look = Math.max(-1, Math.min(1, (this.shipX - cx) / 90)) * 3;
    const charging = a.charge > 0;

    const eye = (ex: number, ey: number, r: number) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      if (blink && !charging) {
        ctx.fillRect(ex - r, ey - 1, r * 2, 2.5);
        return;
      }
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = charging ? "#ff2244" : "#1a1233";
      ctx.beginPath();
      ctx.arc(ex + look * (r / 11), ey + 1, r * (charging ? 0.7 : 0.48), 0, Math.PI * 2);
      ctx.fill();
    };

    ctx.save();
    ctx.globalAlpha = eased;
    if (this.config.boss) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 6 + i);
      ctx.fillStyle = `rgba(255,50,80,${0.1 + pulse * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(cx, y + 34, a.w * 0.55, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowColor = charging ? "#ff2244" : style.body;
    ctx.shadowBlur = charging ? 26 : 16;
    ctx.fillStyle = style.body;
    ctx.strokeStyle = style.body;
    ctx.lineCap = "round";

    const type = ALIEN_TYPES[i % ALIEN_TYPES.length];
    const sw = Math.min(a.w, 72) * (this.config.boss ? 1.25 : 1);
    const spriteName = this.config.boss
      ? "bossove:" + type + "_" + (1 + (Math.floor(t * 4) % 2))
      : charging
        ? "mimozemstane:" + type + "_nabijeni_" + (1 + (Math.floor(t * 10) % 2))
        : "mimozemstane:" + type + "_klid_" + (1 + (Math.floor(t * 5 + i) % 4));
    const [sg, sf] = spriteName.split(":");
    const sprite = this.sp.draw(ctx, sg, sf, cx, y + (a.h - 26) / 2 + 4, sw, sw);
    if (!sprite) switch (i % ALIEN_STYLES.length) {
      case 0: {
        ctx.beginPath();
        ctx.ellipse(cx, y + 26, a.w * 0.34, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = style.dark;
        ctx.beginPath();
        ctx.roundRect(cx - 28, y + 40, 15, 9, 4);
        ctx.roundRect(cx + 13, y + 40, 15, 9, 4);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 22, y + 14, 3.5, 0, Math.PI * 2);
        ctx.arc(cx + 24, y + 30, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 18, y + 11, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        eye(cx, y + 24, 11);
        break;
      }
      case 1: {
        const swing = Math.sin(t * 4 + i) * 5;
        ctx.beginPath();
        ctx.ellipse(cx, y + 31, a.w * 0.3, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 5;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + dir * a.w * 0.26, y + 32);
          ctx.lineTo(cx + dir * (a.w * 0.36), y + 22 + swing * dir);
          ctx.stroke();
          ctx.fillStyle = style.dark;
          ctx.beginPath();
          ctx.arc(cx + dir * (a.w * 0.38), y + 19 + swing * dir, 9, 0.35, Math.PI * 2 - 0.35);
          ctx.lineTo(cx + dir * (a.w * 0.38), y + 19 + swing * dir);
          ctx.fill();
        }
        ctx.lineWidth = 3;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + dir * 12, y + 20);
          ctx.lineTo(cx + dir * 12, y + 8);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        eye(cx - 12, y + 7, 6);
        eye(cx + 12, y + 7, 6);
        break;
      }
      case 2: {
        ctx.beginPath();
        ctx.ellipse(cx, y + 22, a.w * 0.27, 21, 0, Math.PI, 0);
        ctx.lineTo(cx + a.w * 0.27, y + 36);
        ctx.lineTo(cx - a.w * 0.27, y + 36);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 6;
        for (let k = 0; k < 4; k++) {
          const tx = cx - a.w * 0.2 + k * ((a.w * 0.4) / 3);
          ctx.beginPath();
          ctx.moveTo(tx, y + 34);
          ctx.bezierCurveTo(
            tx + Math.sin(t * 5 + k) * 7, y + 40,
            tx - Math.sin(t * 5 + k) * 7, y + 46,
            tx + Math.sin(t * 5 + k + 1) * 5, y + 52,
          );
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        eye(cx - 11, y + 22, 7);
        eye(cx + 11, y + 22, 7);
        break;
      }
      default: {
        ctx.fillStyle = "rgba(160,235,255,0.55)";
        ctx.beginPath();
        ctx.ellipse(cx, y + 24, 19, 16, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#7dd87d";
        ctx.beginPath();
        ctx.arc(cx, y + 22, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = style.body;
        ctx.beginPath();
        ctx.ellipse(cx, y + 33, a.w * 0.4, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        for (let k = 0; k < 5; k++) {
          const lit = Math.floor(t * 4) % 5 === k;
          ctx.fillStyle = lit ? "#fff7b0" : style.dark;
          ctx.beginPath();
          ctx.arc(cx - a.w * 0.3 + k * ((a.w * 0.6) / 4), y + 34, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        eye(cx, y + 21, 3.2);
        break;
      }
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(11,8,32,0.82)";
    ctx.strokeStyle = charging ? "#ff2244" : style.body;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 8, y + a.h - 26, a.w - 16, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 19px ${canvasFontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(a.label, cx, y + a.h - 13);
    ctx.restore();
  }

  private drawBackground() {
    const ctx = this.ctx!;
    if (this.sp.has("pozadi_mlhovina", "mlhovina")) {
      const bg0 = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
      bg0.addColorStop(0, "#070519");
      bg0.addColorStop(1, "#1d0f45");
      ctx.fillStyle = bg0;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      this.sp.draw(ctx, "pozadi_mlhovina", "mlhovina", GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT);
      this.sp.draw(ctx, "pozadi_planeta", "planeta", 110, 292, GAME_WIDTH * 0.4, GAME_HEIGHT * 0.4, { alpha: 0.6 });
      [6, 14, 30].forEach((speed, k) => {
        const off = (this.time * speed) % GAME_HEIGHT;
        for (const dy of [0, -GAME_HEIGHT]) this.sp.draw(ctx, "pozadi_hvezdy_" + (k + 1), "hvezdy_" + (k + 1), GAME_WIDTH / 2, GAME_HEIGHT / 2 + off + dy, GAME_WIDTH, GAME_HEIGHT);
      });
      return;
    }
    const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    bg.addColorStop(0, "#070519");
    bg.addColorStop(0.6, "#120b34");
    bg.addColorStop(1, "#1d0f45");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // mlhovina
    const blobs = [
      { x: 110, y: 120, r: 190, c: "rgba(124,108,255,0.13)" },
      { x: 520, y: 260, r: 210, c: "rgba(255,93,115,0.09)" },
    ];
    for (const b of blobs) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, b.c);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // vzdálená planeta s prstencem
    ctx.save();
    ctx.globalAlpha = 0.55;
    const planet = ctx.createRadialGradient(76, 292, 4, 80, 298, 48);
    planet.addColorStop(0, "#ffb26b");
    planet.addColorStop(1, "#7c2a5e");
    ctx.fillStyle = planet;
    ctx.beginPath();
    ctx.arc(80, 298, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,230,200,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(80, 302, 66, 14, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#ffffff";
    for (const layer of this.layers) {
      ctx.globalAlpha = layer.alpha;
      for (const s of layer.stars) ctx.fillRect(s.x, s.y, layer.size, layer.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawShip() {
    const ctx = this.ctx!;
    if (this.invuln > 0 && Math.floor(this.time * 14) % 2 === 0) return;
    const tilt = Math.max(-0.28, Math.min(0.28, this.shipVx / 1400));
    ctx.save();
    ctx.translate(this.shipX, SHIP_Y - this.jump);
    const shipFrame = this.shipVx < -60 ? "vlevo" : this.shipVx > 60 ? "vpravo" : this.running ? "plamen_" + (1 + (Math.floor(this.time * 14) % 3)) : "klid";
    if (this.sp.draw(ctx, "lod", shipFrame, 0, -2, 52, 52)) {
      if (this.shield) {
        ctx.strokeStyle = `rgba(90,184,255,${0.55 + 0.25 * Math.sin(this.time * 8)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -2, 30, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.rotate(tilt);

    // plamen z trysky
    const flame = 10 + Math.random() * 8 + (this.running ? 4 : 0);
    const fg = ctx.createLinearGradient(0, 8, 0, 8 + flame);
    fg.addColorStop(0, "#fff7b0");
    fg.addColorStop(0.5, "#ff9d3d");
    fg.addColorStop(1, "rgba(255,93,60,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(0, 8 + flame);
    ctx.lineTo(6, 8);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(20, 12);
    ctx.lineTo(8, 6);
    ctx.lineTo(-8, 6);
    ctx.lineTo(-20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0e7490";
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(7, 6);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -2, 4, 0, Math.PI * 2);
    ctx.fill();

    if (this.muzzle > 0) {
      ctx.fillStyle = `rgba(255,240,150,${this.muzzle})`;
      ctx.beginPath();
      ctx.arc(0, -24, 7 * this.muzzle, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.shield) {
      ctx.strokeStyle = `rgba(90,184,255,${0.55 + 0.25 * Math.sin(this.time * 8)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -2, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawHud() {
    const ctx = this.ctx!;
    const charge = 1 - this.cooldown / this.shotInterval;
    ctx.fillStyle = "#102940";
    ctx.fillRect(GAME_WIDTH - 116, GAME_HEIGHT - 24, 102, 12);
    ctx.strokeStyle = "#b4c0d6";
    ctx.lineWidth = 2;
    ctx.strokeRect(GAME_WIDTH - 116, GAME_HEIGHT - 24, 102, 12);
    ctx.fillStyle = "#ffc933";
    ctx.fillRect(GAME_WIDTH - 113, GAME_HEIGHT - 21, 96 * charge, 6);

    const active: { icon: string; left: number; color: string }[] = [];
    if (this.rapid > 0) active.push({ icon: PICKUP_ICONS.rapid, left: this.rapid / 6, color: PICKUP_COLORS.rapid });
    if (this.slow > 0) active.push({ icon: PICKUP_ICONS.slow, left: this.slow / 6, color: PICKUP_COLORS.slow });
    if (this.shield) active.push({ icon: PICKUP_ICONS.shield, left: 1, color: PICKUP_COLORS.shield });
    ctx.fillStyle = "#ffd24d";
    ctx.font = `bold 16px ${canvasFontFamily()}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(`🪙 ${this.coinCount}/${COINS_FOR_PRIZE}`, GAME_WIDTH - 126, GAME_HEIGHT - 18);
    active.forEach((p, k) => {
      const x = 14 + k * 44;
      ctx.fillStyle = "rgba(10,8,30,0.7)";
      ctx.beginPath();
      ctx.roundRect(x, GAME_HEIGHT - 34, 38, 24, 8);
      ctx.fill();
      ctx.fillStyle = p.color;
      ctx.fillRect(x + 4, GAME_HEIGHT - 14, 30 * p.left, 3);
      ctx.font = "15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.icon, x + 19, GAME_HEIGHT - 24);
    });

    if (this.banner > 0) {
      const a = Math.min(1, this.banner * 1.5);
      const grow = 1 + (1.8 - this.banner) * 0.08;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
      ctx.scale(grow, grow);
      ctx.font = `900 64px ${canvasFontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 8;
      ctx.strokeStyle = "rgba(10,8,30,0.9)";
      ctx.strokeText("BOSS", 0, 0);
      ctx.fillStyle = "#ff5d73";
      ctx.fillText("BOSS", 0, 0);
      ctx.restore();
    }
  }

  private draw() {
    this.canvasSize!.applySize();
    const ctx = this.ctx!;
    ctx.setTransform(this.canvas.width / GAME_WIDTH, 0, 0, this.canvas.height / GAME_HEIGHT, 0, 0);
    this.drawBackground();

    ctx.save();

    ctx.strokeStyle = "rgba(255,93,115,0.35)";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(0, LANDING_Y);
    ctx.lineTo(GAME_WIDTH, LANDING_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    this.aliens.forEach((a, i) => {
      if (a.alive) this.drawAlien(a, i);
    });

    // Rázová vlna výbuchu: kruh z kostiček, které se s rozpínáním zmenšují.
    for (const r of this.rings) {
      ctx.globalAlpha = Math.max(0, r.life);
      const n = Math.max(10, Math.min(28, Math.round(r.r / 2.2)));
      const s = 2.5 + 3.5 * r.life;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + r.r * 0.01;
        drawVoxelCube(ctx, r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r, s, k % 3 ? r.color : "#ffffff");
      }
    }
    ctx.globalAlpha = 1;

    // nepřátelské střely
    for (const b of this.bolts) {
      if (this.sp.draw(ctx, "strely", "nepritel", b.x, b.y, 24, 24)) continue;
      ctx.shadowColor = "#ff2244";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ff5d73";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 4.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffd1d8";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 1.8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of PLATFORMS) {
      ctx.fillStyle = "#6b4fb3";
      ctx.fillRect(p.x0, GROUND_Y - p.up, p.x1 - p.x0, 9);
      ctx.fillStyle = "#7ee0b0";
      ctx.fillRect(p.x0, GROUND_Y - p.up, p.x1 - p.x0, 3);
    }
    for (const b of this.blocks) {
      const y = b.y - b.bump * 6;
      ctx.fillStyle = b.full ? "#ffc933" : "#7a6a8f";
      ctx.fillRect(b.x - BLOCK_HALF, y - BLOCK_HALF, BLOCK_HALF * 2, BLOCK_HALF * 2);
      if (!b.full) continue;
      ctx.fillStyle = "#16132b";
      ctx.font = `bold 20px ${canvasFontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", b.x, y + 1);
    }
    ctx.fillStyle = "#ffd24d";
    for (const c of this.coins) {
      if (c.taken) continue;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // bonusy
    for (const p of this.pickups) {
      const pulse = 1 + Math.sin(p.t * 8) * 0.1;
      const pk = p.kind === "shield" ? "stit" : p.kind === "rapid" ? "rychla_strelba" : "zpomaleni";
      if (this.sp.draw(ctx, "bonusy", pk, p.x, p.y, 34 * pulse, 34 * pulse)) continue;
      ctx.shadowColor = PICKUP_COLORS[p.kind];
      ctx.shadowBlur = 16;
      ctx.fillStyle = "rgba(10,8,30,0.85)";
      ctx.strokeStyle = PICKUP_COLORS[p.kind];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 15 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = "16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(PICKUP_ICONS[p.kind], p.x, p.y + 1);
    }

    // střely hráče se světelnou stopou
    for (const b of this.bullets) {
      if (this.sp.draw(ctx, "strely", "hrac", b.x, b.y + 6, 24, 24)) continue;
      const g = ctx.createLinearGradient(0, b.y - 4, 0, b.y + 26);
      g.addColorStop(0, "#fff7b0");
      g.addColorStop(1, "rgba(255,224,102,0)");
      ctx.fillStyle = g;
      ctx.fillRect(b.x - 2.5, b.y - 4, 5, 30);
      ctx.shadowColor = "#ffe066";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(b.x - 2, b.y - 10, 4, 10);
      ctx.shadowBlur = 0;
    }

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      drawVoxelCube(ctx, p.x, p.y, (p.size ?? 3) * (0.55 + 0.45 * Math.min(1, p.life)), p.color);
    }
    ctx.globalAlpha = 1;

    this.drawShip();
    drawFloatTexts(ctx, this.texts);
    ctx.restore();

    if (this.flash.a > 0) {
      ctx.globalAlpha = this.flash.a;
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.globalAlpha = 1;
    }
    this.drawHud();
  }
}
