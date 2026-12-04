// Proměny 3D postav: každý avatar se dá rozpadnout na kostičky a složit v předmět, vozidlo nebo stavbu.
// Tvary jsou čistá data v mřížce (x = dopředu, y = nahoru, z = do strany), barvy jsou role z palety postavy
// (main, second, accent, light, dark), nebo pevné barvy materiálů jako pneumatiky a sklo.
// Kostička má velikost jako při rozpadu postavy (velikost postavy / 23), proto mají tvary kolem 20–24 kostek.
// Pohyblivé části (kola, vrtule, vlajky, kladivo) a částice (výfuk, kouř, jiskry, bubliny) jsou v téže mřížce.

export type FormRole = "main" | "second" | "accent" | "light" | "dark";
export type Paint = FormRole | `#${string}`;
export type Vec3 = [number, number, number];
export type FormCell = { x: number; y: number; z: number; c: Paint; p: string };
export type FormMotion = "drive" | "hover" | "spin" | "sail" | "still";
export type Axis = "x" | "y" | "z";

export type PartAnim =
  | { kind: "spin"; axis: Axis; speed: number }
  | { kind: "swing"; axis: Axis; amp: number; speed: number; phase?: number }
  | { kind: "strike"; axis: Axis; amp: number; speed: number }
  | { kind: "wave"; amp: number; speed: number }
  | { kind: "blink"; speed: number }
  | { kind: "flicker"; speed: number }
  | { kind: "float"; amp: number; speed: number };
export type PartSpec = { pivot: Vec3; anim?: PartAnim; glow?: boolean };
export type EmitterSpec = {
  at: Vec3;
  area?: Vec3;
  dir: Vec3;
  spread?: number;
  gravity?: number;
  rate: number;
  life: number;
  size: number;
  grow?: number;
  colors: Paint[];
  glow?: boolean;
  burst?: { period: number; count: number };
};
export type FormModel = { cells: FormCell[]; parts: Record<string, PartSpec>; emitters: EmitterSpec[] };

export type FormKind =
  | "car" | "plane" | "rocket" | "ufo" | "ship" | "submarine" | "tower" | "castle" | "house" | "igloo" | "treehouse"
  | "mushroom" | "carriage" | "anvil" | "train" | "helicopter" | "balloon" | "windmill" | "lighthouse" | "ferris"
  | "fountain" | "tractor";

type FormOptions = { ears?: boolean; tail?: boolean; haunted?: boolean };
export type AvatarForm = { kind: FormKind; options?: FormOptions };

const car = (o: FormOptions = {}): AvatarForm => ({ kind: "car", options: o });
const f = (kind: FormKind, options?: FormOptions): AvatarForm => ({ kind, options });

// Postava → tvary, kterými se kliknutím postupně prochází (postava → první → druhý → zpět postava).
const AVATAR_FORMS: Record<string, AvatarForm[]> = {
  fox: [car({ ears: true, tail: true }), f("tractor")],
  cat: [car({ ears: true, tail: true }), f("balloon")],
  robopes: [car({ ears: true }), f("tractor")],
  owl: [f("plane"), f("windmill")],
  "comet-rider": [f("plane"), f("rocket")],
  robot: [f("rocket"), f("helicopter")],
  astronaut: [f("rocket"), f("ufo")],
  "star-wanderer": [f("rocket"), f("lighthouse")],
  alien: [f("ufo"), f("rocket")],
  pirate: [f("ship"), f("lighthouse")],
  "coral-guardian": [f("ship"), f("fountain")],
  zralok: [f("submarine"), f("ship")],
  "pearl-diver": [f("submarine"), f("lighthouse")],
  wizard: [f("tower"), f("balloon")],
  carodejnice: [f("tower"), f("mushroom")],
  "moon-witch": [f("tower"), f("ferris")],
  "dragon-mage": [f("tower"), f("castle")],
  dragon: [f("castle"), f("train")],
  princ: [f("castle"), f("carriage")],
  "royal-guard": [f("castle"), f("train")],
  panda: [f("house"), f("ferris")],
  ghost: [f("house", { haunted: true }), f("ferris")],
  winter: [f("igloo"), f("train")],
  "forest-spirit": [f("treehouse"), f("windmill")],
  veverka: [f("treehouse"), f("ferris")],
  skritek: [f("mushroom"), f("windmill")],
  "amber-druid": [f("mushroom"), f("fountain")],
  pumpkin: [f("carriage"), f("house")],
  blacksmith: [f("anvil"), f("train")],
};

export function getAvatarForms(id: string | null | undefined): AvatarForm[] | null {
  return (id && AVATAR_FORMS[id]) || null;
}

/** Natočení tvaru kolem svislé osy, aby byl vidět ze tří čtvrtin. */
export const FORM_YAW: Record<FormKind, number> = {
  car: -0.55, plane: -0.55, rocket: 0.4, ufo: 0, ship: -0.55, submarine: -0.55, tower: 0.35, castle: 0.35, house: 0.45,
  igloo: 0.5, treehouse: 0.4, mushroom: 0.35, carriage: -0.55, anvil: -0.5, train: -0.55, helicopter: -0.55, balloon: 0.3,
  windmill: 0.3, lighthouse: 0.3, ferris: 0.25, fountain: 0.3, tractor: -0.55,
};

export const FORM_MOTION: Record<FormKind, FormMotion> = {
  car: "drive", plane: "hover", rocket: "hover", ufo: "spin", ship: "sail", submarine: "hover", tower: "still",
  castle: "still", house: "still", igloo: "still", treehouse: "still", mushroom: "still", carriage: "drive", anvil: "still",
  train: "drive", helicopter: "hover", balloon: "hover", windmill: "still", lighthouse: "still", ferris: "still",
  fountain: "still", tractor: "drive",
};

const TIRE = "#1d1830", RIM = "#cfc8e4", GLASS = "#7fb8ff", LAMP = "#ffd24d", RED = "#ff5a5a", FLAME = "#ff8a3d";
const WOOD = "#8a5a3c", STONE = "#a6a2bd", STONE_DARK = "#7c7896", SNOW = "#eef4ff", ICE = "#c9dcf2", LEAF = "#4fb35f";
const IRON = "#5d5a73", WATER = "#5ab8ff", SMOKE = "#e3e0ee", SMOKE_DARK = "#a9a5bb", WHITE = "#ffffff";

class Grid {
  cells = new Map<string, FormCell>();
  parts: Record<string, PartSpec> = {};
  emitters: EmitterSpec[] = [];
  private current = "";
  private wheels = 0;
  set(x: number, y: number, z: number, c: Paint) {
    this.cells.set(`${x},${y},${z}`, { x, y, z, c, p: this.current });
  }
  part(name: string, spec: PartSpec, draw: () => void) {
    const previous = this.current;
    this.parts[name] = spec;
    this.current = name;
    draw();
    this.current = previous;
  }
  emit(spec: EmitterSpec) {
    this.emitters.push(spec);
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: Paint) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c);
  }
  /** Svislý válec (kruh v rovině XZ). */
  disc(cx: number, cz: number, r: number, y0: number, y1: number, c: Paint | ((x: number, y: number, z: number) => Paint)) {
    const ri = Math.ceil(r);
    for (let x = -ri; x <= ri; x++) for (let z = -ri; z <= ri; z++)
      if (x * x + z * z <= r * r + r * 0.6) for (let y = y0; y <= y1; y++) this.set(cx + x, y, cz + z, typeof c === "function" ? c(x, y, z) : c);
  }
  /** Ležatý válec podél osy x (kotel lokomotivy). */
  cylinderX(x0: number, x1: number, cy: number, cz: number, r: number, c: Paint) {
    const ri = Math.ceil(r);
    for (let y = -ri; y <= ri; y++) for (let z = -ri; z <= ri; z++)
      if (y * y + z * z <= r * r + r * 0.6) for (let x = x0; x <= x1; x++) this.set(x, cy + y, cz + z, c);
  }
  /** Kužel od poloměru r dole až do špičky. */
  cone(cx: number, cz: number, r: number, y0: number, height: number, c: Paint) {
    for (let i = 0; i < height; i++) this.disc(cx, cz, r * (1 - i / height), y0 + i, y0 + i, c);
  }
  /** Kolo v rovině XY (osa podél z); se `spin` se točí kolem vlastní osy. */
  wheel(cx: number, cy: number, z0: number, z1: number, r: number, c: Paint, hub: Paint, spin?: number) {
    const draw = () => {
      const ri = Math.ceil(r);
      for (let x = -ri; x <= ri; x++) for (let y = -ri; y <= ri; y++) {
        const d = x * x + y * y;
        // Paprsek na obvodu kola, aby bylo otáčení vidět.
        const spoke = r >= 1.5 && (x === 0 || y === 0) && d > 1;
        if (d <= r * r + r * 0.6) for (let z = z0; z <= z1; z++) this.set(cx + x, cy + y, z, d <= 1 ? hub : spoke ? RIM : c);
      }
    };
    if (spin) this.part(`wheel${this.wheels++}`, { pivot: [cx, cy, (z0 + z1) / 2], anim: { kind: "spin", axis: "z", speed: spin } }, draw);
    else draw();
  }
  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, c: Paint | ((x: number, y: number, z: number) => Paint), upper = false) {
    for (let x = -Math.ceil(rx); x <= rx; x++) for (let y = upper ? 0 : -Math.ceil(ry); y <= ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++)
      if ((x / (rx + .5)) ** 2 + (y / (ry + .5)) ** 2 + (z / (rz + .5)) ** 2 <= 1)
        this.set(cx + x, cy + y, cz + z, typeof c === "function" ? c(x, y, z) : c);
  }
  line(a: Vec3, b: Vec3, c: Paint) {
    const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]));
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      this.set(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t), c);
    }
  }
  /** Jen kostky na povrchu, vycentrované v x a z, spodek na y = 0; stejně se posunou osy částí a zdroje částic. */
  model(): FormModel {
    const all = [...this.cells.values()];
    const hidden = (x: number, y: number, z: number, p: string) => this.cells.get(`${x},${y},${z}`)?.p === p;
    const shell = all.filter(({ x, y, z, p }) =>
      !hidden(x + 1, y, z, p) || !hidden(x - 1, y, z, p) || !hidden(x, y + 1, z, p) || !hidden(x, y - 1, z, p) || !hidden(x, y, z + 1, p) || !hidden(x, y, z - 1, p));
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, z0 = Infinity, z1 = -Infinity;
    for (const v of shell) {
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const move = ([x, y, z]: Vec3): Vec3 => [x - cx, y - y0, z - cz];
    const parts = Object.fromEntries(Object.entries(this.parts).map(([name, spec]) => [name, { ...spec, pivot: move(spec.pivot) }]));
    return {
      cells: shell.map((v) => ({ ...v, x: v.x - cx, y: v.y - y0, z: v.z - cz })),
      parts,
      emitters: this.emitters.map((e) => ({ ...e, at: move(e.at) })),
    };
  }
}

const exhaust = (at: Vec3, dir: Vec3, dark = false): EmitterSpec => ({
  at, dir, spread: .5, rate: 6, life: 1, size: .55, grow: 2.4, colors: dark ? [SMOKE_DARK, "#6d6880"] : [SMOKE, SMOKE_DARK],
});
const smoke = (at: Vec3, rate = 3): EmitterSpec => ({
  at, dir: [-.8, 2.6, 0], spread: .5, rate, life: 2.2, size: .75, grow: 2.4, colors: [SMOKE, SMOKE_DARK],
});

const BUILDERS: Record<FormKind, (g: Grid, o: FormOptions) => void> = {
  car(g, o) {
    g.box(-3, 15, 2, 3, 0, 6, "main");
    g.box(10, 15, 4, 4, 0, 6, "main");
    g.box(-3, 0, 4, 4, 0, 6, "main");
    g.box(1, 9, 4, 4, 0, 6, "main");
    g.box(2, 8, 5, 6, 1, 5, "main");
    g.box(8, 8, 5, 6, 1, 5, GLASS);
    g.box(2, 7, 5, 6, 1, 1, GLASS);
    g.box(2, 7, 5, 6, 5, 5, GLASS);
    g.box(4, 4, 5, 6, 1, 1, "main");
    g.box(4, 4, 5, 6, 5, 5, "main");
    g.box(2, 8, 7, 7, 1, 5, "main");
    g.box(2, 8, 7, 7, 3, 3, "light");
    g.box(10, 15, 4, 4, 3, 3, "light");
    g.box(-3, 0, 4, 4, 3, 3, "light");
    g.box(-3, 15, 3, 3, 0, 0, "second");
    g.box(-3, 15, 3, 3, 6, 6, "second");
    for (const x of [1, 11]) for (const [z0, z1] of [[-1, 0], [6, 7]]) g.wheel(x, 1, z0, z1, 1.5, TIRE, RIM, -9);
    g.box(16, 16, 1, 3, 1, 5, "light");
    g.box(17, 17, 3, 3, 3, 3, "dark");
    g.part("lights", { pivot: [15, 3, 3], anim: { kind: "blink", speed: 1.2 }, glow: true }, () => {
      g.box(15, 15, 3, 3, 0, 1, LAMP);
      g.box(15, 15, 3, 3, 5, 6, LAMP);
    });
    g.box(-3, -3, 3, 3, 0, 1, RED);
    g.box(-3, -3, 3, 3, 5, 6, RED);
    g.box(-4, -4, 1, 1, 1, 1, IRON);
    g.box(-4, -4, 1, 1, 5, 5, IRON);
    g.emit(exhaust([-5, 1, 1], [-3, .6, 0]));
    g.emit(exhaust([-5, 1, 5], [-3, .6, 0]));
    if (o.ears) for (const z of [1, 5]) {
      g.set(4, 8, z, "main");
      g.set(4, 9, z, "dark");
    }
    if (o.tail) g.part("tail", { pivot: [-3, 5, 3], anim: { kind: "swing", axis: "y", amp: .35, speed: 7 } }, () => {
      g.box(-4, -3, 5, 6, 2, 4, "main");
      g.box(-6, -5, 6, 7, 2, 4, "light");
    });
  },
  plane(g) {
    g.box(-8, 8, 3, 5, -1, 1, "main");
    g.box(9, 10, 3, 5, -1, 1, "second");
    g.box(-2, 3, 4, 4, -10, 10, "main");
    g.box(-2, 3, 4, 4, -10, -9, "accent");
    g.box(-2, 3, 4, 4, 9, 10, "accent");
    g.part("rudder", { pivot: [-7, 7, 0], anim: { kind: "swing", axis: "y", amp: .2, speed: 1.6 } }, () => g.box(-9, -6, 6, 9, 0, 0, "second"));
    g.box(-9, -6, 5, 5, -4, 4, "main");
    g.box(3, 6, 6, 6, -1, 1, GLASS);
    g.box(-6, 6, 4, 4, -2, -2, "light");
    g.box(-6, 6, 4, 4, 2, 2, "light");
    g.part("prop", { pivot: [11, 4, 0], anim: { kind: "spin", axis: "x", speed: 28 } }, () => {
      g.box(11, 11, 1, 7, 0, 0, "dark");
      g.box(11, 11, 4, 4, -3, 3, "dark");
    });
    g.set(12, 4, 0, LAMP);
    for (const z of [-3, 3]) {
      g.box(2, 2, 1, 2, z, z, "dark");
      g.wheel(2, 0, z, z, 0.7, TIRE, TIRE);
    }
    g.box(-8, -8, 1, 2, 0, 0, "dark");
    for (const z of [-10, 10]) g.emit({ at: [-3, 4, z], dir: [-7, 0, 0], spread: .2, rate: 10, life: .6, size: .35, grow: 1.8, colors: [WHITE, SMOKE] });
  },
  rocket(g) {
    g.disc(0, 0, 3, 4, 15, "main");
    g.disc(0, 0, 3, 8, 8, "light");
    g.disc(0, 0, 3, 14, 14, "second");
    g.cone(0, 0, 3, 16, 6, "second");
    g.set(0, 22, 0, "accent");
    g.part("window", { pivot: [0, 11, 3], anim: { kind: "blink", speed: .8 }, glow: true }, () => g.box(-1, 1, 11, 12, 3, 3, GLASS));
    g.box(-1, 1, 10, 10, 3, 3, "light");
    g.box(-1, 1, 13, 13, 3, 3, "light");
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let i = 0; i < 3; i++) g.box(x * (4 + i), x * (4 + i), 2, 7 - i * 2, z * (4 + i), z * (4 + i), "accent");
    }
    g.disc(0, 0, 2, 2, 3, "dark");
    g.part("flame", { pivot: [0, 1, 0], anim: { kind: "flicker", speed: 22 }, glow: true }, () => {
      g.disc(0, 0, 1, 0, 1, FLAME);
      g.set(0, -1, 0, LAMP);
    });
    g.emit({ at: [0, -1.5, 0], dir: [0, -7, 0], spread: 1.6, rate: 34, life: .38, size: .6, grow: .15, colors: [FLAME, LAMP, WHITE], glow: true });
    g.emit({ at: [0, -3.5, 0], area: [2, 0, 2], dir: [0, -.5, 0], spread: 2.5, rate: 6, life: 1.4, size: .7, grow: 2.2, colors: [SMOKE, SMOKE_DARK] });
  },
  ufo(g) {
    g.disc(0, 0, 10, 5, 5, "second");
    g.disc(0, 0, 8, 4, 4, "dark");
    g.disc(0, 0, 8, 6, 6, "main");
    g.ellipsoid(0, 7, 0, 4, 4, 4, GLASS, true);
    g.ellipsoid(0, 7, 0, 2, 3, 2, "main", true);
    g.part("lights", { pivot: [0, 5, 0], anim: { kind: "blink", speed: 6 }, glow: true }, () => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.set(Math.round(Math.cos(a) * 9), 5, Math.round(Math.sin(a) * 9), i % 2 ? LAMP : "accent");
      }
    });
    for (const [x, z] of [[5, 5], [-5, 5], [5, -5], [-5, -5]]) {
      g.box(x, x, 1, 3, z, z, "dark");
      g.set(x, 0, z, "light");
    }
    g.part("beam", { pivot: [0, 3, 0], glow: true }, () => g.disc(0, 0, 2, 3, 3, LAMP));
    g.emit({ at: [0, 2, 0], area: [3, 0, 3], dir: [0, -3, 0], spread: .3, rate: 14, life: .8, size: .35, grow: .4, colors: ["#9dffb0", LAMP], glow: true });
  },
  ship(g) {
    for (let y = 0; y <= 4; y++) {
      const w = 1 + y;
      g.box(-9 + (4 - y), 9 - (4 - y), y, y, -w, w, y < 2 ? "dark" : "main");
    }
    g.box(10, 11, 3, 4, -1, 1, "main");
    g.box(-9, 8, 5, 5, -5, 5, WOOD);
    g.box(-9, 8, 4, 4, -5, -5, "light");
    g.box(-9, 8, 4, 4, 5, 5, "light");
    g.box(0, 0, 6, 19, 0, 0, WOOD);
    g.part("sail", { pivot: [1, 12, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 1.4 } }, () => {
      g.box(1, 1, 8, 17, -5, 5, "light");
      g.box(1, 1, 11, 13, -5, 5, "second");
    });
    g.box(-6, -6, 7, 13, 0, 0, WOOD);
    g.part("jib", { pivot: [-5, 10, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 1.4, phase: 1 } }, () => g.box(-5, -5, 8, 12, -3, 3, "light"));
    g.part("flag", { pivot: [0, 18, 0], anim: { kind: "wave", amp: .7, speed: 6 } }, () => g.box(-3, -1, 18, 19, 0, 0, "accent"));
    g.box(-9, -6, 6, 8, -3, 3, "second");
    g.box(-8, -7, 7, 7, 4, 4, GLASS);
    g.box(-8, -7, 7, 7, -4, -4, GLASS);
    g.emit({ at: [12, 1, 0], area: [0, 0, 3], dir: [2, 4, 0], spread: 2, gravity: 14, rate: 10, life: .7, size: .4, grow: .6, colors: [WHITE, "#bfe6ff"] });
  },
  submarine(g) {
    g.box(-9, 9, 2, 7, -3, 3, "main");
    g.box(-11, -10, 3, 6, -2, 2, "main");
    g.box(10, 11, 3, 6, -2, 2, "main");
    g.box(12, 12, 4, 5, -1, 1, "second");
    g.box(-9, 9, 2, 2, -3, 3, "second");
    g.box(-2, 3, 8, 10, -1, 1, "second");
    g.part("periscope", { pivot: [2, 12, 0], anim: { kind: "swing", axis: "y", amp: .9, speed: .9 } }, () => {
      g.box(2, 2, 11, 13, 0, 0, "dark");
      g.box(3, 4, 13, 13, 0, 0, "dark");
    });
    g.part("portholes", { pivot: [0, 5, 0], anim: { kind: "blink", speed: 1.5 }, glow: true }, () => {
      for (const x of [-6, -2, 2, 6]) {
        g.set(x, 5, -3, GLASS);
        g.set(x, 5, 3, GLASS);
      }
    });
    g.box(-1, 2, 9, 9, -1, -1, GLASS);
    g.box(-1, 2, 9, 9, 1, 1, GLASS);
    g.part("prop", { pivot: [-12, 4, 0], anim: { kind: "spin", axis: "x", speed: 16 } }, () => {
      g.box(-13, -12, 4, 4, -3, 3, "dark");
      g.box(-13, -12, 1, 7, 0, 0, "dark");
    });
    g.box(-11, -9, 8, 8, 0, 0, "accent");
    g.box(-11, -9, 4, 4, -5, 5, "accent");
    g.box(-4, -4, 0, 1, 0, 0, "dark");
    g.box(4, 4, 0, 1, 0, 0, "dark");
    g.box(-5, 5, 0, 0, 0, 0, "dark");
    g.emit({ at: [-14, 4, 0], area: [0, 2, 2], dir: [-1, 3, 0], spread: .8, rate: 8, life: 1.6, size: .35, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  tower(g) {
    g.disc(0, 0, 4, 0, 14, STONE);
    for (const y of [4, 9, 14]) g.disc(0, 0, 4, y, y, "second");
    g.disc(0, 0, 5, 15, 15, "main");
    g.cone(0, 0, 5, 16, 8, "main");
    g.disc(0, 0, 5, 16, 16, "light");
    g.part("star", { pivot: [0, 25, 0], anim: { kind: "spin", axis: "y", speed: 2.5 }, glow: true }, () => {
      g.box(0, 0, 24, 26, 0, 0, LAMP);
      g.box(-1, 1, 25, 25, 0, 0, LAMP);
    });
    g.box(-1, 1, 0, 3, 4, 4, WOOD);
    g.set(0, 3, 4, "dark");
    g.part("windows", { pivot: [0, 9, 0], anim: { kind: "blink", speed: 1 }, glow: true }, () => {
      g.box(-1, 1, 7, 8, 4, 4, LAMP);
      g.box(-1, 1, 11, 12, -4, -4, LAMP);
      g.box(3, 4, 11, 12, 1, 2, LAMP);
      g.box(-4, -3, 6, 7, -1, 0, LAMP);
    });
    g.box(1, 2, 0, 0, -3, -2, "accent");
    g.emit({ at: [0, 22, 0], area: [5, 3, 5], dir: [0, .6, 0], spread: .8, rate: 8, life: 1.6, size: .3, grow: 0, colors: [LAMP, "accent", WHITE], glow: true });
  },
  castle(g) {
    g.box(-8, 8, 0, 8, -6, 6, STONE);
    for (let x = -8; x <= 8; x += 2) for (const z of [-6, 6]) g.set(x, 9, z, STONE_DARK);
    for (let z = -6; z <= 6; z += 2) for (const x of [-8, 8]) g.set(x, 9, z, STONE_DARK);
    [[-8, -6], [8, -6], [-8, 6], [8, 6]].forEach(([x, z], i) => {
      g.disc(x, z, 2, 0, 12, STONE_DARK);
      g.cone(x, z, 3, 13, 5, "main");
      g.box(x, x, 18, 20, z, z, "dark");
      g.part(`flag${i}`, { pivot: [x, 20, z], anim: { kind: "wave", amp: .6, speed: 6 + i } }, () => g.box(x + 1, x + 3, 19, 20, z, z, "accent"));
    });
    g.part("gate", { pivot: [0, 0, 6], anim: { kind: "swing", axis: "x", amp: .06, speed: .7 } }, () => {
      g.box(-2, 2, 0, 4, 6, 6, WOOD);
      g.box(-1, 1, 5, 5, 6, 6, WOOD);
      g.box(-2, 2, 2, 2, 6, 6, "dark");
    });
    g.box(-1, 1, 6, 8, 7, 7, "main");
    g.set(0, 7, 7, "accent");
    g.part("windows", { pivot: [0, 5, 6], anim: { kind: "blink", speed: .7 }, glow: true }, () => {
      for (const x of [-5, 5]) g.box(x, x, 5, 6, 6, 6, LAMP);
    });
    g.box(-3, 3, 9, 13, -3, 3, "second");
    g.cone(0, 0, 3.5, 14, 5, "main");
    g.box(0, 0, 19, 21, 0, 0, "dark");
    g.part("banner", { pivot: [0, 21, 0], anim: { kind: "wave", amp: .8, speed: 5 } }, () => g.box(1, 4, 20, 21, 0, 0, LAMP));
  },
  house(g, o) {
    const wall = o.haunted ? "second" : "light";
    const roof = o.haunted ? "dark" : "main";
    g.box(-6, 6, 0, 6, -5, 5, wall);
    for (let i = 0; i <= 6; i++) g.box(-7, 7, 7 + i, 7 + i, -6 + i, 6 - i, roof);
    g.box(-7, 7, 7, 7, -6, -6, "accent");
    g.box(-7, 7, 7, 7, 6, 6, "accent");
    g.part("door", { pivot: [-1, 0, 5], anim: { kind: "swing", axis: "y", amp: o.haunted ? .5 : .08, speed: o.haunted ? 2 : .8 } }, () => g.box(-1, 1, 0, 3, 5, 5, WOOD));
    g.set(1, 2, 6, LAMP);
    g.part("windows", { pivot: [0, 3, 0], anim: { kind: "blink", speed: o.haunted ? 5 : .6 }, glow: true }, () => {
      for (const x of [-4, 4]) g.box(x - 1, x, 3, 4, 5, 5, o.haunted ? LAMP : GLASS);
      for (const z of [-2, 2]) g.box(6, 6, 3, 4, z - 1, z, o.haunted ? LAMP : GLASS);
    });
    g.box(3, 4, 9, 14, -3, -2, o.haunted ? STONE_DARK : "second");
    g.box(-6, 6, 0, 0, -5, 5, o.haunted ? STONE_DARK : "second");
    g.emit(smoke([3.5, 15.5, -2.5]));
    if (o.haunted) {
      g.part("ghost", { pivot: [-9, 12, 2], anim: { kind: "float", amp: 1.4, speed: 2 } }, () => {
        g.box(-10, -8, 11, 14, 2, 3, WHITE);
        g.box(-10, -10, 10, 10, 2, 3, WHITE);
        g.box(-8, -8, 10, 10, 2, 3, WHITE);
        g.set(-10, 13, 4, "dark");
        g.set(-8, 13, 4, "dark");
      });
    }
  },
  igloo(g) {
    g.ellipsoid(0, 0, 0, 8, 8, 8, (x, y, z) => ((y % 3 === 0 || (x + z + (y % 6 < 3 ? 0 : 2)) % 4 === 0) ? ICE : SNOW), true);
    g.box(-3, 3, 0, 5, 6, 11, SNOW);
    g.box(-3, 3, 5, 5, 6, 11, ICE);
    g.part("door", { pivot: [0, 1, 11], anim: { kind: "blink", speed: .6 }, glow: true }, () => g.box(-2, 2, 0, 3, 11, 11, "#ffb347"));
    g.box(0, 0, 9, 13, 0, 0, WOOD);
    g.part("flag", { pivot: [0, 13, 0], anim: { kind: "wave", amp: .7, speed: 6 } }, () => {
      g.box(1, 3, 12, 13, 0, 0, "main");
      g.box(1, 2, 11, 11, 0, 0, "second");
    });
    g.box(-8, -7, 0, 1, 4, 5, "main");
    g.set(-7, 2, 4, "accent");
    g.emit({ at: [0, 18, 0], area: [11, 1, 11], dir: [.4, -2, 0], spread: .4, rate: 10, life: 4, size: .3, grow: .8, colors: [WHITE, SNOW] });
    g.emit(smoke([0, 9, 0], 1.5));
  },
  treehouse(g) {
    g.box(-1, 1, 0, 13, -1, 1, WOOD);
    g.box(-2, 2, 0, 0, -2, 2, WOOD);
    g.box(-5, 5, 8, 8, -4, 4, WOOD);
    g.box(-3, 3, 9, 12, -2, 3, "second");
    for (let i = 0; i <= 4; i++) g.box(-4 + i, 4 - i, 13 + i, 13 + i, -3, 4, "main");
    g.box(-1, 0, 9, 11, 3, 3, WOOD);
    g.part("window", { pivot: [2, 10, 3], anim: { kind: "blink", speed: .7 }, glow: true }, () => g.box(2, 2, 10, 11, 3, 3, LAMP));
    g.part("canopy", { pivot: [0, 16, 0], anim: { kind: "swing", axis: "z", amp: .04, speed: 1.3 } }, () =>
      g.ellipsoid(0, 20, 0, 8, 4, 7, (x, y, z) => ((x * 3 + y * 5 + z * 7) % 5 === 0 ? "accent" : LEAF)));
    for (let y = 1; y <= 7; y += 2) g.box(3, 4, y, y, 1, 1, WOOD);
    g.box(3, 3, 1, 8, 2, 2, WOOD);
    g.part("swing", { pivot: [5, 8, -4], anim: { kind: "swing", axis: "x", amp: .35, speed: 2.2 } }, () => {
      g.box(5, 5, 4, 7, -4, -4, WOOD);
      g.box(4, 6, 3, 3, -4, -4, "accent");
    });
    g.box(-5, -5, 7, 8, 4, 4, WOOD);
    g.emit({ at: [0, 17, 0], area: [12, 2, 10], dir: [.6, -1.4, 0], spread: .5, rate: 3, life: 4, size: .35, grow: 1, colors: [LEAF, "accent"] });
  },
  mushroom(g) {
    g.disc(0, 0, 4, 0, 8, "light");
    g.ellipsoid(0, 9, 0, 8, 6, 8, (x, y, z) => ((Math.abs(x) % 5 === 2 && Math.abs(z) % 5 === 1) || (y > 4 && (x + z) % 4 === 0) ? "light" : "main"), true);
    g.disc(0, 0, 8, 9, 9, "second");
    g.part("door", { pivot: [-1, 0, 4], anim: { kind: "swing", axis: "y", amp: .1, speed: .9 } }, () => g.box(-1, 1, 0, 3, 4, 4, WOOD));
    g.part("windows", { pivot: [0, 5, 3], anim: { kind: "blink", speed: .9 }, glow: true }, () => {
      g.box(2, 3, 5, 6, 3, 3, LAMP);
      g.box(-3, -2, 5, 6, 3, 3, LAMP);
    });
    g.box(-2, 2, 0, 0, 5, 6, STONE);
    g.box(5, 6, 0, 2, 3, 4, LEAF);
    g.box(-6, -5, 0, 1, -3, -2, LEAF);
    g.emit({ at: [0, 7, 0], area: [18, 10, 18], dir: [0, .4, 0], spread: .8, rate: 5, life: 2.6, size: .25, grow: 0, colors: ["#d9ff7a", LAMP], glow: true });
  },
  carriage(g) {
    g.ellipsoid(0, 8, 0, 7, 5, 5, (x) => (Math.abs(x) % 3 === 0 ? "second" : "main"));
    g.part("stem", { pivot: [0, 14, 0], anim: { kind: "swing", axis: "z", amp: .15, speed: 2.5 } }, () => {
      g.box(-1, 0, 14, 16, 0, 0, LEAF);
      g.box(1, 2, 15, 15, 0, 1, LEAF);
    });
    g.part("window", { pivot: [0, 8, 5], anim: { kind: "blink", speed: .8 }, glow: true }, () => {
      g.box(-1, 1, 7, 9, 5, 5, GLASS);
      g.box(-2, 2, 7, 9, -5, -5, GLASS);
    });
    g.box(-2, 2, 6, 6, 5, 5, LAMP);
    g.box(-2, 2, 10, 10, 5, 5, LAMP);
    g.box(-6, 6, 3, 3, -1, 1, "dark");
    for (const x of [-5, 5]) for (const [z0, z1] of [[-6, -5], [5, 6]]) g.wheel(x, 3, z0, z1, 3, LAMP, "accent", -3);
    g.box(7, 9, 4, 4, -1, 1, "dark");
    g.box(9, 9, 5, 7, -1, 1, "dark");
    g.emit({ at: [0, 8, 0], area: [14, 10, 12], dir: [0, .8, 0], spread: .6, rate: 9, life: 1.1, size: .22, grow: 0, colors: [LAMP, WHITE], glow: true });
  },
  anvil(g) {
    g.box(-5, 5, 0, 1, -4, 4, WOOD);
    g.box(-4, 4, 2, 3, -3, 3, IRON);
    g.box(-2, 2, 4, 7, -2, 2, IRON);
    g.box(-7, 6, 8, 10, -3, 3, IRON);
    g.box(-7, 6, 10, 10, -3, 3, RIM);
    g.box(7, 9, 9, 10, -2, 2, IRON);
    g.box(10, 11, 9, 9, -1, 1, IRON);
    g.box(12, 12, 9, 9, 0, 0, IRON);
    g.box(-9, -8, 8, 10, -2, 2, IRON);
    g.part("ingot", { pivot: [0, 11, 0], anim: { kind: "flicker", speed: 9 }, glow: true }, () => g.box(-3, 1, 11, 11, -1, 1, FLAME));
    // Kladivo se otáčí kolem konce násady: úhel 0 = úder do kovu na kovadlině.
    g.part("hammer", { pivot: [10, 13, 0], anim: { kind: "strike", axis: "z", amp: .9, speed: 4 } }, () => {
      g.box(1, 10, 13, 13, 0, 0, WOOD);
      g.box(-2, 0, 12, 15, -1, 1, "main");
      g.box(-2, 0, 15, 15, -1, 1, "light");
    });
    g.emit({ at: [-1, 12, 0], dir: [0, 4, 0], spread: 6, gravity: 18, rate: 0, life: .6, size: .25, grow: .2, colors: [LAMP, FLAME, WHITE], glow: true, burst: { period: Math.PI / 4, count: 16 } });
  },
  train(g) {
    g.box(-8, 8, 2, 3, -3, 3, "dark");
    g.cylinderX(-2, 8, 7, 0, 3, "main");
    g.box(0, 0, 4, 10, -3, 3, "second");
    g.box(4, 4, 4, 10, -3, 3, "second");
    g.box(-8, -3, 4, 10, -3, 3, "main");
    g.box(-7, -4, 7, 8, -3, -3, GLASS);
    g.box(-7, -4, 7, 8, 3, 3, GLASS);
    g.box(-9, -2, 11, 11, -4, 4, "second");
    g.box(5, 6, 10, 13, -1, 1, "dark");
    g.box(4, 7, 14, 14, -2, 2, "dark");
    g.box(9, 10, 1, 2, -3, 3, "accent");
    g.part("lamp", { pivot: [9, 8, 0], anim: { kind: "blink", speed: 1.5 }, glow: true }, () => g.box(9, 9, 8, 8, 0, 0, LAMP));
    g.box(1, 2, 10, 11, -1, 1, "light");
    for (const x of [-5, 0, 5]) for (const z of [-4, 4]) g.wheel(x, 2, z, z, 2, TIRE, RIM, -6);
    g.part("rod", { pivot: [0, 2, 5], anim: { kind: "spin", axis: "z", speed: -6 } }, () => g.box(-1, 1, 1, 1, 5, 5, RIM));
    g.emit({ at: [5.5, 15.5, 0], dir: [-2, 3, 0], spread: .8, rate: 5, life: 2, size: .9, grow: 2.6, colors: [SMOKE, SMOKE_DARK] });
  },
  helicopter(g) {
    g.ellipsoid(0, 6, 0, 6, 4, 4, "main");
    g.box(4, 6, 6, 8, -2, 2, GLASS);
    g.box(-1, 2, 5, 5, -4, 4, "light");
    g.box(-14, -6, 7, 8, 0, 0, "main");
    g.box(-14, -13, 8, 11, 0, 0, "second");
    for (const z of [-3, 3]) {
      g.box(-5, 6, 0, 0, z, z, "dark");
      g.box(6, 6, 1, 1, z, z, "dark");
      g.box(-3, -3, 1, 2, z, z, "dark");
      g.box(3, 3, 1, 2, z, z, "dark");
    }
    g.box(0, 0, 11, 11, 0, 0, "dark");
    g.part("rotor", { pivot: [0, 12, 0], anim: { kind: "spin", axis: "y", speed: 16 } }, () => {
      g.box(-11, 11, 12, 12, 0, 0, "dark");
      g.box(0, 0, 12, 12, -11, 11, "dark");
      g.set(0, 12, 0, "accent");
    });
    g.part("tailRotor", { pivot: [-14, 9, 1], anim: { kind: "spin", axis: "z", speed: 22 } }, () => {
      g.box(-14, -14, 7, 11, 1, 1, "dark");
      g.box(-16, -12, 9, 9, 1, 1, "dark");
    });
    g.part("beacon", { pivot: [-14, 12, 0], anim: { kind: "blink", speed: 3 }, glow: true }, () => g.set(-14, 12, 0, RED));
    g.emit({ at: [0, -.5, 0], area: [10, 0, 8], dir: [0, .2, 0], spread: 3, rate: 8, life: .7, size: .4, grow: 1.6, colors: [SMOKE] });
  },
  balloon(g) {
    g.ellipsoid(0, 17, 0, 7, 8, 7, (x, y, z) => (Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 4)) % 2 ? "main" : y > 5 ? "accent" : "second"));
    g.disc(0, 0, 3, 9, 9, "dark");
    for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.line([x, 4, z], [Math.sign(x) * 4, 10, Math.sign(z) * 4], "dark");
    g.box(-3, 3, 0, 3, -3, 3, WOOD);
    g.box(-3, 3, 3, 3, -3, 3, "accent");
    g.box(-1, 1, 4, 4, -1, 1, IRON);
    g.part("flame", { pivot: [0, 5, 0], anim: { kind: "flicker", speed: 16 }, glow: true }, () => {
      g.box(0, 0, 5, 7, 0, 0, FLAME);
      g.set(0, 6, 1, LAMP);
      g.set(0, 6, -1, LAMP);
    });
    g.emit({ at: [0, 7.5, 0], dir: [0, 3.5, 0], spread: .6, rate: 14, life: .35, size: .35, grow: .2, colors: [FLAME, LAMP], glow: true });
  },
  windmill(g) {
    for (let y = 0; y <= 13; y++) g.disc(0, 0, 5 - y * .2, y, y, y % 4 === 3 ? "second" : "light");
    g.cone(0, 0, 4, 14, 6, "main");
    g.box(-1, 1, 0, 3, 4, 5, WOOD);
    g.part("window", { pivot: [0, 9, 4], anim: { kind: "blink", speed: .6 }, glow: true }, () => g.box(0, 1, 8, 9, 4, 4, LAMP));
    g.part("blades", { pivot: [0, 14, 6], anim: { kind: "spin", axis: "z", speed: 1.6 } }, () => {
      g.box(-10, 10, 14, 14, 6, 6, WOOD);
      g.box(0, 0, 4, 24, 6, 6, WOOD);
      g.box(2, 9, 15, 16, 6, 6, "light");
      g.box(-9, -2, 12, 13, 6, 6, "light");
      g.box(-2, -1, 16, 23, 6, 6, "light");
      g.box(1, 2, 5, 12, 6, 6, "light");
      g.box(0, 0, 14, 14, 5, 7, "dark");
    });
    g.emit({ at: [0, 14, 7], area: [20, 20, 2], dir: [1.5, .3, 0], spread: .3, rate: 3, life: 1.2, size: .25, grow: 2, colors: [WHITE] });
  },
  lighthouse(g) {
    g.disc(0, 0, 6, 0, 0, STONE_DARK);
    g.disc(2, 3, 2, 1, 1, STONE_DARK);
    for (let y = 1; y <= 16; y++) g.disc(0, 0, 4 - y * .08, y, y, Math.floor((y - 1) / 3) % 2 ? "light" : "main");
    g.disc(0, 0, 4, 17, 17, "dark");
    g.disc(0, 0, 2, 18, 20, GLASS);
    g.part("lamp", { pivot: [0, 19, 0], anim: { kind: "flicker", speed: 6 }, glow: true }, () => g.box(0, 0, 18, 20, 0, 0, LAMP));
    g.part("beam", { pivot: [0, 19, 0], anim: { kind: "spin", axis: "y", speed: 2 }, glow: true }, () => {
      g.box(3, 9, 19, 19, 0, 0, LAMP);
      g.box(6, 9, 18, 20, 0, 0, LAMP);
    });
    g.cone(0, 0, 3, 21, 3, "second");
    g.box(-1, 1, 1, 4, 3, 4, WOOD);
    g.part("door", { pivot: [0, 2, 4], anim: { kind: "blink", speed: .5 }, glow: true }, () => g.set(0, 3, 4, LAMP));
    g.emit({ at: [0, 1, 0], area: [14, 0, 14], dir: [0, 2, 0], spread: 1.2, gravity: 6, rate: 6, life: .8, size: .35, grow: .8, colors: [WHITE, "#bfe6ff"] });
  },
  ferris(g) {
    g.box(-8, 8, 0, 0, -3, 3, "dark");
    for (const z of [-2, 2]) {
      g.line([-6, 1, z], [0, 11, z], "second");
      g.line([6, 1, z], [0, 11, z], "second");
    }
    g.part("wheel", { pivot: [0, 11, 0], anim: { kind: "spin", axis: "z", speed: .7 } }, () => {
      for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
        const d = Math.sqrt(x * x + y * y);
        if (d >= 8.4 && d <= 9.6) g.set(x, 11 + y, 0, (x + y) % 4 === 0 ? LAMP : "main");
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ex = Math.round(Math.cos(a) * 9), ey = Math.round(Math.sin(a) * 9);
        g.line([0, 11, 0], [ex, 11 + ey, 0], "light");
        g.box(ex - 1, ex + 1, 11 + ey - 2, 11 + ey - 1, -1, 1, i % 3 === 0 ? "accent" : i % 3 === 1 ? "second" : "main");
      }
      g.box(0, 0, 11, 11, -1, 1, "dark");
    });
    g.part("bulbs", { pivot: [0, 0, 3], anim: { kind: "blink", speed: 4 }, glow: true }, () => {
      for (let x = -8; x <= 8; x += 2) g.set(x, 0, 4, x % 4 === 0 ? LAMP : "accent");
    });
    g.emit({ at: [0, 11, 0], area: [18, 18, 2], dir: [0, .5, 0], spread: .4, rate: 6, life: 1, size: .22, grow: 0, colors: [LAMP, WHITE], glow: true });
  },
  fountain(g) {
    g.disc(0, 0, 7, 0, 2, STONE);
    g.disc(0, 0, 7, 1, 1, "main");
    g.part("pool", { pivot: [0, 2, 0], anim: { kind: "blink", speed: 2 }, glow: true }, () => g.disc(0, 0, 6, 2, 2, WATER));
    g.disc(0, 0, 1, 3, 6, STONE);
    g.disc(0, 0, 3, 7, 7, STONE);
    g.disc(0, 0, 3, 7, 7, (x, _y, z) => (x * x + z * z <= 4 ? WATER : STONE));
    g.disc(0, 0, 1, 8, 9, "second");
    g.set(0, 10, 0, "accent");
    g.emit({ at: [0, 10.5, 0], dir: [0, 7, 0], spread: 2.4, gravity: 16, rate: 34, life: 1, size: .35, grow: .6, colors: [WATER, "#8fd3ff", WHITE] });
    g.emit({ at: [0, 7.5, 0], area: [5, 0, 5], dir: [0, 2, 0], spread: 1.5, gravity: 12, rate: 14, life: .6, size: .3, grow: .5, colors: ["#8fd3ff", WHITE] });
  },
  tractor(g) {
    for (const [z0, z1] of [[-5, -4], [4, 5]]) g.wheel(-4, 4, z0, z1, 4, TIRE, "accent", -4);
    for (const [z0, z1] of [[-4, -4], [4, 4]]) g.wheel(6, 2, z0, z1, 2, TIRE, "accent", -8);
    g.box(-3, 8, 3, 6, -2, 2, "main");
    g.box(2, 8, 7, 8, -2, 2, "main");
    g.box(9, 9, 4, 7, -2, 2, "dark");
    g.part("lights", { pivot: [9, 8, 0], anim: { kind: "blink", speed: 1.2 }, glow: true }, () => {
      g.set(9, 8, -2, LAMP);
      g.set(9, 8, 2, LAMP);
    });
    g.box(-6, -1, 7, 13, -2, 2, "second");
    g.box(-5, -2, 9, 12, -2, -2, GLASS);
    g.box(-5, -2, 9, 12, 2, 2, GLASS);
    g.box(-1, -1, 9, 12, -1, 1, GLASS);
    g.box(-7, 0, 14, 14, -3, 3, "main");
    g.box(4, 4, 9, 13, 1, 1, "dark");
    g.box(-8, -7, 3, 4, -1, 1, "dark");
    g.emit(exhaust([4, 14, 1], [-1, 3, 0], true));
  },
};

export function buildFormModel(form: AvatarForm): FormModel {
  const g = new Grid();
  BUILDERS[form.kind](g, form.options ?? {});
  return g.model();
}
