// Proměny 3D postav: každý avatar se dá rozpadnout na kostičky a složit v předmět, vozidlo nebo stavbu.
// Tvary jsou čistá data v mřížce (x = dopředu, y = nahoru, z = do strany), barvy jsou role z palety postavy
// (main, second, accent, light, dark), nebo pevné barvy materiálů jako pneumatiky a sklo.
// Kostička má velikost jako při rozpadu postavy (velikost postavy / 23), proto mají tvary kolem 20–24 kostek.
// Pohyblivé části (kola, vrtule, vlajky, kladivo) a částice (výfuk, kouř, jiskry, bubliny) jsou v téže mřížce.

export type FormRole = "main" | "second" | "accent" | "light" | "dark";
export type Paint = FormRole | `#${string}`;
export type Vec3 = [number, number, number];
// t = odstín kostičky (lehký šum jasu), aby plochy z menších kostek nepůsobily ploše.
export type FormCell = { x: number; y: number; z: number; c: Paint; p: string; t?: number };
export type FormMotion = "drive" | "hover" | "spin" | "sail" | "still";
export type Axis = "x" | "y" | "z";

export type PartAnim =
  | { kind: "spin"; axis: Axis; speed: number }
  | { kind: "swing"; axis: Axis; amp: number; speed: number; phase?: number }
  | { kind: "strike"; axis: Axis; amp: number; speed: number }
  | { kind: "wave"; amp: number; speed: number; axis?: "y" | "z" }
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
// cell = velikost kostičky v jednotkách mřížky (po zjemnění 1/2).
export type FormModel = { cells: FormCell[]; parts: Record<string, PartSpec>; emitters: EmitterSpec[]; cell: number };

export type FormKind =
  | "car" | "plane" | "rocket" | "ufo" | "ship" | "submarine" | "tower" | "castle" | "house" | "igloo" | "treehouse"
  | "mushroom" | "carriage" | "anvil" | "train" | "helicopter" | "balloon" | "windmill" | "lighthouse" | "ferris"
  | "fountain" | "tractor" | "broom" | "carpet" | "motorbike" | "bus" | "sled" | "wagon" | "firetruck";

type FormOptions = { ears?: boolean; tail?: boolean; haunted?: boolean };
export type AvatarForm = { kind: FormKind; options?: FormOptions };

const car = (o: FormOptions = {}): AvatarForm => ({ kind: "car", options: o });
const f = (kind: FormKind, options?: FormOptions): AvatarForm => ({ kind, options });

// Postava → tvary, kterými se kliknutím postupně prochází (postava → první → druhý → … → zpět postava).
// Každá postava má mezi tvary aspoň jedno vozidlo.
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
  carodejnice: [f("tower"), f("broom"), f("mushroom")],
  "moon-witch": [f("tower"), f("broom"), f("ferris")],
  "dragon-mage": [f("tower"), f("carpet"), f("castle")],
  // Avatary bez 3D modelu: postavička z kostek podle SVG (buildAvatarFigure) a její vozidlo.
  ninja: [f("motorbike"), f("helicopter")],
  king: [f("carriage"), f("castle")],
  founder: [car(), f("house")],
  chemik: [f("balloon"), f("fountain")],
  captain: [f("ship"), f("lighthouse")],
  "sea-wolf": [f("ship"), f("submarine")],
  mermaid: [f("submarine"), f("fountain")],
  fairy: [f("carpet"), f("mushroom")],
  ranger: [f("tractor"), f("treehouse")],
  knight: [f("carriage"), f("castle")],
  princess: [f("carriage"), f("castle")],
  diver: [f("submarine"), f("lighthouse")],
  octopus: [f("submarine"), f("ship")],
  frog: [f("ship"), f("mushroom")],
  penguin: [f("sled"), f("igloo")],
  unicorn: [f("balloon"), f("castle")],
  koala: [car({ ears: true }), f("treehouse")],
  llama: [f("wagon"), f("windmill")],
  capybara: [f("bus", { ears: true }), f("fountain")],
  yeti: [f("sled"), f("igloo")],
  doctor: [f("helicopter"), f("house")],
  chef: [f("bus"), f("house")],
  firefighter: [f("firetruck"), f("helicopter")],
  detective: [car(), f("lighthouse")],
  pilot: [f("plane"), f("helicopter")],
  inventor: [f("balloon"), f("windmill")],
  archaeologist: [f("wagon"), f("tower")],
  sailor: [f("ship"), f("lighthouse")],
  explorer: [f("balloon"), f("treehouse")],
  elf: [f("wagon"), f("treehouse")],
  dwarf: [f("train"), f("anvil")],
  vampire: [f("broom"), f("castle")],
  mummy: [f("carpet"), f("tower")],
  "robot-dino": [f("rocket"), f("train")],
  phoenix: [f("plane"), f("rocket")],
  cosmic: [f("ufo"), f("rocket")],
  piratka: [f("ship"), f("lighthouse")],
  kosmonautka: [f("rocket"), f("ufo")],
  dragon: [f("castle"), f("train")],
  princ: [f("castle"), f("carriage")],
  "royal-guard": [f("castle"), f("train")],
  panda: [f("house"), f("bus", { ears: true }), f("ferris")],
  ghost: [f("house", { haunted: true }), f("ship", { haunted: true }), f("ferris")],
  winter: [f("igloo"), f("sled"), f("train")],
  "forest-spirit": [f("treehouse"), f("wagon"), f("windmill")],
  veverka: [f("treehouse"), f("motorbike", { tail: true }), f("ferris")],
  skritek: [f("mushroom"), f("wagon"), f("windmill")],
  "amber-druid": [f("mushroom"), f("carpet"), f("fountain")],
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
  windmill: 0.3, lighthouse: 0.3, ferris: 0.25, fountain: 0.3, tractor: -0.55, broom: -0.55, carpet: -0.45,
  motorbike: -0.55, bus: -0.55, sled: -0.55, wagon: -0.55, firetruck: -0.55,
};

export const FORM_MOTION: Record<FormKind, FormMotion> = {
  car: "drive", plane: "hover", rocket: "hover", ufo: "spin", ship: "sail", submarine: "hover", tower: "still",
  castle: "still", house: "still", igloo: "still", treehouse: "still", mushroom: "still", carriage: "drive", anvil: "still",
  train: "drive", helicopter: "hover", balloon: "hover", windmill: "still", lighthouse: "still", ferris: "still",
  fountain: "still", tractor: "drive", broom: "hover", carpet: "hover", motorbike: "drive", bus: "drive", sled: "drive",
  wagon: "drive", firetruck: "drive",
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
  has(x: number, y: number, z: number) {
    return this.cells.has(`${x},${y},${z}`);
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
  /**
   * Každá kostka mřížky se rozdělí na 2 × 2 × 2 menší. Vnitřní se vynechají a na hranách a rozích
   * plných těles se odeberou vnější, takže tvary mají zkosené hrany a víc detailu.
   */
  model(): FormModel {
    const all = [...this.cells.values()];
    const filled = (x: number, y: number, z: number, p: string) => this.cells.get(`${x},${y},${z}`)?.p === p;
    const shell: FormCell[] = [];
    for (const v of all) {
      const { x, y, z, p } = v;
      let neighbours = 0;
      for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (filled(x + a, y + b, z + c, p)) neighbours++;
      if (neighbours === 6) continue;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const open = +!filled(x + sx, y, z, p) + +!filled(x, y + sy, z, p) + +!filled(x, y, z + sz, p);
        if (open === 0 || (open >= 2 && neighbours >= 3)) continue;
        const hash = Math.sin((x * 2 + sx) * 12.99 + (y * 2 + sy) * 78.23 + (z * 2 + sz) * 37.72) * 43758.5;
        shell.push({ ...v, x: x + sx * .25, y: y + sy * .25, z: z + sz * .25, t: .93 + (hash - Math.floor(hash)) * .1 });
      }
    }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, z0 = Infinity, z1 = -Infinity;
    for (const v of shell) {
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    y0 += .25; // spodní plocha nejnižší kostičky leží na nule
    const move = ([x, y, z]: Vec3): Vec3 => [x - cx, y - y0, z - cz];
    const parts = Object.fromEntries(Object.entries(this.parts).map(([name, spec]) => [name, { ...spec, pivot: move(spec.pivot) }]));
    return {
      cells: shell.map((v) => ({ ...v, x: v.x - cx, y: v.y - y0, z: v.z - cz })),
      parts,
      emitters: this.emitters.map((e) => ({ ...e, at: move(e.at) })),
      cell: .5,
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
  ship(g, o) {
    const sail = o.haunted ? "dark" : "light";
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
      g.box(1, 1, 8, 17, -5, 5, sail);
      g.box(1, 1, 11, 13, -5, 5, "second");
      if (o.haunted) for (const [y, z] of [[9, -3], [15, 2], [12, 4]]) g.set(1, y, z, "#12102a");
    });
    g.box(-6, -6, 7, 13, 0, 0, WOOD);
    g.part("jib", { pivot: [-5, 10, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 1.4, phase: 1 } }, () => g.box(-5, -5, 8, 12, -3, 3, sail));
    g.part("flag", { pivot: [0, 18, 0], anim: { kind: "wave", amp: .7, speed: 6 } }, () => g.box(-3, -1, 18, 19, 0, 0, o.haunted ? "dark" : "accent"));
    g.box(-9, -6, 6, 8, -3, 3, "second");
    g.box(-8, -7, 7, 7, 4, 4, GLASS);
    g.box(-8, -7, 7, 7, -4, -4, GLASS);
    g.emit({ at: [12, 1, 0], area: [0, 0, 3], dir: [2, 4, 0], spread: 2, gravity: 14, rate: 10, life: .7, size: .4, grow: .6, colors: [WHITE, "#bfe6ff"] });
    if (o.haunted) {
      g.part("lanterns", { pivot: [-9, 8, 0], anim: { kind: "blink", speed: 2.5 }, glow: true }, () => {
        g.set(-10, 8, 3, "#9dffb0");
        g.set(-10, 8, -3, "#9dffb0");
        g.set(9, 7, 0, "#9dffb0");
      });
      g.emit({ at: [0, 10, 0], area: [18, 10, 10], dir: [0, .7, 0], spread: .5, rate: 5, life: 2, size: .3, grow: .5, colors: ["#9dffb0", WHITE], glow: true });
    }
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
  firetruck(g) {
    g.box(-12, 12, 2, 7, -4, 4, "#e0362c");
    g.box(6, 12, 8, 11, -4, 4, "#e0362c");
    g.box(10, 12, 9, 10, -3, 3, GLASS);
    g.box(7, 9, 9, 10, -4, -4, GLASS);
    g.box(7, 9, 9, 10, 4, 4, GLASS);
    g.box(-12, 12, 4, 4, -4, 4, "main");
    g.box(-12, 5, 8, 8, -4, 4, RIM);
    g.box(13, 13, 2, 4, -4, 4, RIM);
    g.part("siren", { pivot: [9, 12, 0], anim: { kind: "blink", speed: 5 }, glow: true }, () => {
      g.set(8, 12, -2, "#4a8bff");
      g.set(8, 12, 2, RED);
      g.set(9, 12, 0, "#4a8bff");
      g.set(10, 12, -2, RED);
      g.set(10, 12, 2, "#4a8bff");
    });
    g.part("ladder", { pivot: [-8, 9, 0], anim: { kind: "swing", axis: "z", amp: .12, speed: 1.2 } }, () => {
      for (const z of [-2, 2]) g.box(-12, 4, 9, 9, z, z, RIM);
      for (let x = -11; x <= 3; x += 2) g.box(x, x, 9, 9, -1, 1, RIM);
    });
    g.box(-10, -10, 3, 6, 4, 4, "light");
    g.box(-12, -11, 3, 5, -5, -5, LAMP);
    g.part("lights", { pivot: [12, 4, 0], anim: { kind: "blink", speed: 1.2 }, glow: true }, () => {
      g.set(13, 5, -3, LAMP);
      g.set(13, 5, 3, LAMP);
    });
    for (const x of [-8, 0, 8]) for (const z of [-5, 5]) g.wheel(x, 2, z, z, 2, TIRE, RIM, -8);
    g.box(-13, -13, 6, 6, 0, 0, IRON);
    g.emit({ at: [-14, 6, 0], dir: [-6, 3, 0], spread: 1.2, gravity: 12, rate: 26, life: .9, size: .35, grow: 1.2, colors: [WATER, "#8fd3ff", WHITE] });
    g.emit(exhaust([-13, 1, 3], [-3, .5, 0], true));
  },
  broom(g) {
    g.line([-10, 6, 0], [11, 8, 0], WOOD);
    g.box(-10, -10, 5, 7, -1, 1, "main");
    g.part("bristles", { pivot: [-10, 6, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 4 } }, () => {
      for (let x = -17; x <= -11; x++) {
        const r = 1 + (-10 - x) * .4;
        for (let y = -Math.ceil(r); y <= r; y++) for (let z = -Math.ceil(r); z <= r; z++)
          if (y * y + z * z <= r * r + r * .6) g.set(x, 6 + y, z, (y + z + x) % 3 === 0 ? "#b8862f" : "#d9a441");
      }
    });
    g.box(-3, 2, 8, 8, -1, 1, "main");
    g.box(-3, -3, 9, 10, -1, 1, "main");
    g.box(-3, 2, 8, 8, 0, 0, "accent");
    g.box(6, 6, 5, 7, 0, 0, "dark");
    g.part("lantern", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .35, speed: 3 }, glow: true }, () => g.box(6, 6, 3, 4, 0, 0, LAMP));
    g.emit({ at: [-18, 6, 0], area: [0, 2, 2], dir: [-4, .4, 0], spread: .8, rate: 16, life: .8, size: .3, grow: 0, colors: [LAMP, "accent", WHITE], glow: true });
  },
  carpet(g) {
    g.part("carpet", { pivot: [-10, 4, 0], anim: { kind: "wave", axis: "y", amp: .6, speed: 5 } }, () => {
      for (let x = -9; x <= 9; x++) for (let z = -6; z <= 6; z++) {
        const edge = Math.abs(x) === 9 || Math.abs(z) === 6;
        const diamond = (Math.abs(x % 6) + Math.abs(z)) % 6 === 2;
        g.set(x, 4, z, edge ? "second" : diamond ? "accent" : "main");
      }
      for (let z = -6; z <= 6; z += 2) {
        g.set(-10, 4, z, "light");
        g.set(10, 4, z, "light");
      }
    });
    g.part("cushion", { pivot: [0, 5, 0], anim: { kind: "float", amp: .3, speed: 5 } }, () => {
      g.box(-3, 3, 5, 5, -3, 3, "second");
      g.box(-3, 3, 6, 6, -3, -3, "accent");
    });
    g.part("lamp", { pivot: [2, 7, 2], anim: { kind: "flicker", speed: 9 }, glow: true }, () => {
      g.box(1, 3, 6, 6, 1, 3, LAMP);
      g.set(2, 7, 2, FLAME);
    });
    g.emit({ at: [0, 3, 0], area: [18, 0, 12], dir: [0, -1.2, 0], spread: .6, rate: 12, life: 1, size: .25, grow: 0, colors: [LAMP, "accent", WHITE], glow: true });
  },
  motorbike(g, o) {
    g.wheel(-6, 3, 0, 0, 2.5, TIRE, RIM, -11);
    g.wheel(7, 3, 0, 0, 2.5, TIRE, RIM, -11);
    g.line([-6, 3, 1], [-1, 6, 1], "main");
    g.line([-6, 3, -1], [-1, 6, -1], "main");
    g.box(-2, 2, 3, 5, -1, 1, IRON);
    g.box(-1, 4, 6, 7, -1, 1, "main");
    g.box(0, 3, 7, 7, 0, 0, "light");
    g.box(-5, -1, 7, 7, -1, 1, "dark");
    g.box(-7, -5, 6, 6, -1, 1, "main");
    g.line([7, 3, 1], [5, 9, 1], RIM);
    g.line([7, 3, -1], [5, 9, -1], RIM);
    g.box(5, 5, 9, 9, -3, 3, "dark");
    g.box(5, 9, 6, 6, 0, 0, "accent");
    g.part("light", { pivot: [6, 8, 0], anim: { kind: "blink", speed: 1.4 }, glow: true }, () => g.set(6, 8, 0, LAMP));
    g.box(-7, -2, 3, 3, 2, 2, RIM);
    g.emit(exhaust([-8, 3, 2], [-3, .5, 0]));
    if (o.tail) g.part("tail", { pivot: [-6, 8, 0], anim: { kind: "swing", axis: "y", amp: .3, speed: 6 } }, () => {
      g.box(-8, -7, 8, 10, -1, 1, "main");
      g.box(-10, -9, 10, 12, -1, 1, "main");
      g.box(-10, -9, 13, 13, -1, 1, "light");
    });
  },
  bus(g, o) {
    g.box(-11, 11, 2, 10, -4, 4, "main");
    g.box(-11, 11, 4, 4, -4, 4, "second");
    g.box(-11, 11, 10, 10, -4, 4, "light");
    g.part("windows", { pivot: [0, 7, 0], anim: { kind: "blink", speed: .5 }, glow: true }, () => {
      for (let x = -9; x <= 8; x++) if (x % 3 !== 0) for (const z of [-4, 4]) g.box(x, x, 7, 8, z, z, GLASS);
    });
    g.box(11, 11, 6, 9, -3, 3, GLASS);
    g.box(11, 11, 10, 10, -2, 2, "accent");
    g.box(-1, 1, 2, 8, 4, 4, "dark");
    g.part("lights", { pivot: [11, 4, 0], anim: { kind: "blink", speed: 1.2 }, glow: true }, () => {
      g.set(11, 4, -3, LAMP);
      g.set(11, 4, 3, LAMP);
    });
    g.set(-11, 4, -3, RED);
    g.set(-11, 4, 3, RED);
    for (const x of [-7, 7]) for (const z of [-5, 5]) g.wheel(x, 2, z, z, 2, TIRE, RIM, -7);
    if (o.ears) for (const x of [-8, 8]) g.box(x - 1, x, 11, 12, -1, 0, "dark");
    g.emit(exhaust([-12, 1, 3], [-3, .5, 0], true));
  },
  sled(g) {
    for (const z of [-3, 3]) {
      g.box(-8, 8, 0, 0, z, z, RIM);
      g.set(9, 1, z, RIM);
      g.box(10, 10, 2, 3, z, z, RIM);
      g.box(-5, -5, 1, 1, z, z, RIM);
      g.box(5, 5, 1, 1, z, z, RIM);
    }
    g.box(-7, 7, 2, 2, -3, 3, WOOD);
    g.box(-7, 6, 3, 4, -3, -3, "main");
    g.box(-7, 6, 3, 4, 3, 3, "main");
    g.box(-8, -7, 3, 8, -3, 3, "main");
    g.box(-8, -7, 8, 8, -3, 3, "accent");
    g.box(-7, 6, 4, 4, -3, -3, "accent");
    g.box(-7, 6, 4, 4, 3, 3, "accent");
    g.box(-5, -2, 3, 6, -2, 1, "second");
    g.box(-4, -3, 7, 7, -1, 0, "light");
    g.box(0, 3, 3, 5, 0, 2, "light");
    g.box(0, 3, 4, 4, 1, 1, RED);
    g.part("bells", { pivot: [7, 4, 0], anim: { kind: "swing", axis: "x", amp: .3, speed: 7 }, glow: true }, () => {
      g.set(7, 4, -3, LAMP);
      g.set(7, 4, 3, LAMP);
    });
    g.emit({ at: [-9, .5, 0], area: [0, 0, 6], dir: [-2.5, 2.5, 0], spread: 1.2, gravity: 8, rate: 16, life: .7, size: .35, grow: .8, colors: [WHITE, SNOW] });
    g.emit({ at: [0, 16, 0], area: [22, 1, 12], dir: [.3, -2, 0], spread: .4, rate: 8, life: 4, size: .3, grow: .8, colors: [WHITE, SNOW] });
  },
  wagon(g) {
    g.box(-7, 7, 4, 4, -4, 4, WOOD);
    g.box(-7, 7, 5, 6, -4, -4, WOOD);
    g.box(-7, 7, 5, 6, 4, 4, WOOD);
    g.box(-7, -7, 5, 6, -4, 4, WOOD);
    g.box(7, 7, 5, 6, -4, 4, WOOD);
    g.box(-7, 7, 6, 6, -4, -4, "main");
    g.box(-7, 7, 6, 6, 4, 4, "main");
    g.ellipsoid(0, 7, 0, 5, 2, 3, (x, y, z) => ((x * 5 + y * 3 + z * 7) % 4 === 0 ? "accent" : (x + z) % 3 === 0 ? "second" : LEAF), true);
    for (const x of [-4, 4]) for (const z of [-5, 5]) g.wheel(x, 3, z, z, 3, WOOD, "dark", -4);
    g.box(8, 12, 4, 4, 0, 0, WOOD);
    g.box(12, 12, 4, 4, -2, 2, WOOD);
    g.box(-7, -7, 7, 10, 4, 4, WOOD);
    g.part("lantern", { pivot: [-7, 10, 4], anim: { kind: "swing", axis: "x", amp: .3, speed: 4 }, glow: true }, () => g.set(-7, 9, 5, LAMP));
    g.emit({ at: [0, 9, 0], area: [12, 6, 8], dir: [0, .5, 0], spread: .8, rate: 5, life: 2, size: .25, grow: 0, colors: ["#d9ff7a", LAMP], glow: true });
  },
};

export type FigureTraits = { id?: string; bg: string; skin: string; head: "round" | "box" | "ghost"; ears: string; eyes: string; mouth: string };

type FigureKit = { g: Grid; skin: Paint; cloth: Paint; clothDark: Paint; top: number; headY: number; box: boolean };
// Postavy, které místo nohou mají ocas, sukni nebo chapadla.
const LEGLESS = new Set(["mermaid", "princess"]);
const GOLD = "#ffc933", BLACK = "#211c33", HAT_WHITE = "#f4f1ea";

/** Brim hat: crown of the hat sits on top of the head, brim around it. */
function hat(k: FigureKit, crown: Paint, brim: Paint, height = 3, brimR = 6.5, crownR = 4) {
  k.g.disc(0, 0, brimR, k.top - 1, k.top - 1, brim);
  k.g.disc(0, 0, crownR, k.top, k.top + height - 1, crown);
}
function helmet(k: FigureKit, c: Paint) {
  k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, (x, y, z) => (z > 3 && y < 3 && Math.abs(x) < 5 ? GLASS : c), true);
}
function inHand(k: FigureKit, draw: () => void, name = "tool") {
  k.g.part(name, { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 } }, draw);
}

// Doplňky, podle kterých se postavičky poznají (klobouky, nástroje, křídla…).
const FIGURE_KITS: Record<string, (k: FigureKit) => void> = {
  ninja(k) {
    k.g.box(-5, 5, 13, 14, 4, 6, BLACK);
    k.g.part("ties", { pivot: [0, 18, -5], anim: { kind: "swing", axis: "y", amp: .5, speed: 5 } }, () => k.g.box(-1, 1, 17, 18, -7, -6, RED));
    k.g.line([-3, 5, -3], [3, 11, -3], "#9aa4c4");
  },
  king(k) {
    k.g.part("cape", { pivot: [0, 10, -3], anim: { kind: "swing", axis: "x", amp: .08, speed: 1.8 } }, () => k.g.box(-5, 5, 1, 10, -3, -3, RED));
    inHand(k, () => {
      k.g.box(6, 6, 4, 11, 1, 1, GOLD);
      k.g.box(5, 7, 12, 13, 0, 2, RED);
    });
  },
  founder(k) {
    k.g.box(-4, -1, 16, 16, 6, 6, BLACK);
    k.g.box(1, 4, 16, 16, 6, 6, BLACK);
    k.g.box(0, 0, 5, 9, 3, 3, RED);
  },
  chemik(k) {
    k.g.box(-4, 4, 4, 10, -2, 2, HAT_WHITE);
    k.g.box(-6, 6, 9, 9, -1, 1, HAT_WHITE);
    k.g.box(-4, 4, 17, 17, 5, 6, "#3ddc97");
    inHand(k, () => {
      k.g.box(6, 6, 5, 6, 1, 2, GLASS);
      k.g.box(6, 6, 4, 4, 1, 2, "#3ddc97");
    });
    k.g.emit({ at: [6, 7, 2], dir: [0, 1.5, 0], spread: .5, rate: 4, life: 1, size: .25, grow: 1.4, colors: ["#3ddc97", WHITE], glow: true });
  },
  captain(k) {
    hat(k, HAT_WHITE, BLACK, 2, 5.5, 5);
    k.g.box(-1, 1, k.top, k.top + 1, 5, 5, GOLD);
  },
  "sea-wolf"(k) {
    hat(k, BLACK, BLACK, 2, 6.5);
    k.g.box(-1, 1, k.top + 1, k.top + 1, 4, 4, WHITE);
    k.g.box(1, 3, 16, 17, 6, 6, BLACK);
    k.g.line([1, 18, 5], [5, 15, 4], BLACK);
  },
  mermaid(k) {
    k.g.part("tail", { pivot: [0, 3, 0], anim: { kind: "swing", axis: "z", amp: .18, speed: 2.2 } }, () => {
      k.g.box(-3, 3, 0, 3, -2, 2, "#2fb8a8");
      k.g.box(-2, 2, -2, -1, -1, 1, "#2fb8a8");
      k.g.box(-5, -2, -3, -3, -1, 1, "#7ee0d0");
      k.g.box(2, 5, -3, -3, -1, 1, "#7ee0d0");
    });
    k.g.emit({ at: [0, 18, 3], area: [10, 6, 4], dir: [0, 1.2, 0], spread: .4, rate: 3, life: 1.6, size: .25, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  fairy(k) {
    for (const sx of [-1, 1]) k.g.part(`wing${sx}`, { pivot: [sx * 2, 8, -3], anim: { kind: "swing", axis: "y", amp: .45, speed: 9, phase: sx > 0 ? 0 : Math.PI } }, () => {
      k.g.box(sx * 3, sx * 8, 7, 12, -3, -3, "#e6c8ff");
      k.g.box(sx * 3, sx * 6, 4, 6, -3, -3, "#bfe6ff");
    });
    inHand(k, () => {
      k.g.box(6, 6, 4, 9, 1, 1, GOLD);
      k.g.set(6, 10, 1, LAMP);
    });
    k.g.emit({ at: [0, 10, -3], area: [14, 10, 4], dir: [0, -.6, 0], spread: .5, rate: 7, life: 1.4, size: .22, grow: 0, colors: [LAMP, WHITE, "#ff9ec7"], glow: true });
  },
  ranger(k) {
    hat(k, "#6b8a3a", "#4e6a2a", 2, 7);
    k.g.box(-1, 1, k.top, k.top, 4, 4, GOLD);
  },
  knight(k) {
    k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, (x, y, z) => (z > 4 && y < 2 && y > -2 && Math.abs(x) < 4 ? BLACK : RIM), true);
    k.g.box(0, 0, k.top + 1, k.top + 3, -1, 1, RED);
    inHand(k, () => {
      k.g.box(6, 6, 5, 14, 1, 1, RIM);
      k.g.box(5, 7, 5, 5, 0, 2, GOLD);
    });
    k.g.box(-7, -7, 4, 9, -1, 3, "#5a6cff");
    k.g.box(-7, -7, 6, 7, 1, 1, GOLD);
  },
  princess(k) {
    for (let y = 0; y <= 5; y++) k.g.disc(0, 0, 5 - y * .4, y, y, y % 2 ? k.cloth : shade(String(k.cloth), 1.2));
    k.g.part("wand", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "z", amp: .3, speed: 3 } }, () => {
      k.g.box(6, 6, 4, 8, 1, 1, GOLD);
      k.g.box(5, 7, 9, 9, 1, 1, LAMP);
      k.g.box(6, 6, 8, 10, 1, 1, LAMP);
    });
    k.g.emit({ at: [6, 10, 1], dir: [0, .8, 0], spread: 1.2, rate: 6, life: 1, size: .22, grow: 0, colors: [LAMP, "#ff9ec7"], glow: true });
  },
  diver(k) {
    k.g.ellipsoid(0, k.headY, 0, 7, 7, 7, (x, y, z) => (z > 3 && Math.abs(x) < 4 && Math.abs(y) < 4 ? GLASS : "#c99a3a"));
    for (const [x, y] of [[-4, 0], [4, 0], [0, 4]]) k.g.set(x, k.headY + y, 6, "#8a6a2a");
    k.g.box(-3, 3, 5, 10, -4, -3, "#c99a3a");
    k.g.emit({ at: [0, k.top + 2, 0], dir: [0, 2, 0], spread: .6, rate: 4, life: 1.8, size: .3, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  octopus(k) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.round(Math.cos(a) * 3), z = Math.round(Math.sin(a) * 3);
      k.g.part(`arm${i}`, { pivot: [x, 4, z], anim: { kind: "swing", axis: Math.abs(x) > Math.abs(z) ? "z" : "x", amp: .3, speed: 3, phase: i } }, () => {
        k.g.line([x, 4, z], [Math.round(x * 1.9), 0, Math.round(z * 1.9)], k.skin);
        k.g.set(Math.round(x * 1.9), 0, Math.round(z * 1.9), shade(String(k.skin), 1.3));
      });
    }
  },
  frog(k) {
    for (const sx of [-1, 1]) {
      k.g.ellipsoid(sx * 3, k.top - 1, 1, 2, 2, 2, k.skin);
      k.g.set(sx * 3, k.top - 1, 3, WHITE);
      k.g.set(sx * 3, k.top - 1, 4, BLACK);
    }
  },
  penguin(k) {
    k.g.box(-3, 3, 4, 9, 3, 3, WHITE);
    k.g.box(-2, 2, 12, 14, 3, 6, WHITE);
    k.g.box(-1, 1, 14, 14, 6, 7, FLAME);
    k.g.box(-3, -1, 0, 0, 0, 3, FLAME);
    k.g.box(1, 3, 0, 0, 0, 3, FLAME);
  },
  unicorn(k) {
    for (let i = 0; i < 4; i++) k.g.set(0, k.top + i, 3 - Math.floor(i / 2), i % 2 ? GOLD : LAMP);
    const mane = ["#ff7a8a", "#ffd24d", "#3ddc97", "#5ab8ff", "#a87bff"];
    k.g.part("mane", { pivot: [0, k.top, -3], anim: { kind: "swing", axis: "x", amp: .15, speed: 3 } }, () => {
      mane.forEach((c, i) => k.g.box(-1, 1, k.top - i * 2, k.top - i * 2 + 1, -5 - Math.floor(i / 2), -4 - Math.floor(i / 2), c as Paint));
    });
    k.g.emit({ at: [0, k.top + 3, 2], dir: [0, .8, 0], spread: 1.4, rate: 5, life: 1.2, size: .22, grow: 0, colors: mane as Paint[], glow: true });
  },
  koala(k) {
    for (const sx of [-1, 1]) k.g.ellipsoid(sx * 5, k.top - 2, 0, 2, 2, 1, (x, y, z) => (z > 0 && Math.abs(x) < 2 && Math.abs(y) < 2 ? "#f0c8d8" : "#8a8aa0"));
    k.g.box(-1, 1, 13, 15, 5, 6, BLACK);
  },
  llama(k) {
    for (const sx of [-1, 1]) k.g.box(sx * 3, sx * 3, k.top, k.top + 3, 0, 0, k.skin);
    k.g.disc(0, 0, 4.5, 4, 10, (x, y, z) => ((x + y + z) % 2 ? k.cloth : shade(String(k.cloth), 1.15)));
    k.g.box(-4, 4, 7, 7, -3, 3, RED);
  },
  capybara(k) {
    k.g.box(-2, 2, 12, 14, 5, 7, shade(String(k.skin), .85));
    k.g.box(-1, 1, 14, 14, 7, 7, BLACK);
    k.g.ellipsoid(0, k.top + 1, 0, 2, 1, 2, FLAME);
    k.g.set(0, k.top + 3, 0, LEAF);
  },
  yeti(k) {
    k.g.disc(0, 0, 5, 3, 11, (x, y, z) => ((x * 3 + y * 7 + z * 5) % 4 === 0 ? ICE : SNOW));
    for (const sx of [-1, 1]) k.g.line([sx * 4, k.top - 1, 0], [sx * 6, k.top + 2, 0], ICE);
    k.g.emit({ at: [0, 22, 0], area: [12, 2, 8], dir: [0, -1.5, 0], spread: .3, rate: 4, life: 3, size: .25, grow: 1, colors: [WHITE] });
  },
  doctor(k) {
    k.g.box(-4, 4, 4, 10, -2, 2, HAT_WHITE);
    k.g.box(-3, 3, 4, 4, 2, 2, HAT_WHITE);
    k.g.line([-3, 10, 3], [0, 7, 3], BLACK);
    k.g.line([3, 10, 3], [0, 7, 3], BLACK);
    k.g.box(0, 0, 6, 6, 3, 3, RIM);
    k.g.disc(0, 4, 1.5, k.top - 1, k.top - 1, RIM);
    k.g.box(-1, 1, 7, 9, -3, -3, RED);
    k.g.box(-2, 2, 8, 8, -3, -3, RED);
  },
  chef(k) {
    k.g.disc(0, 0, 4, k.top, k.top + 1, HAT_WHITE);
    k.g.ellipsoid(0, k.top + 4, 0, 5, 3, 5, HAT_WHITE);
    k.g.box(-4, 4, 4, 10, 3, 3, HAT_WHITE);
    inHand(k, () => {
      k.g.box(6, 6, 4, 10, 1, 1, WOOD);
      k.g.box(5, 7, 11, 12, 1, 1, WOOD);
    });
    k.g.emit(smoke([0, k.top + 8, 0], 1));
  },
  firefighter(k) {
    k.g.ellipsoid(0, k.headY + 2, 0, 6, 4, 6, "#e0362c", true);
    k.g.disc(0, 0, 7, k.headY + 2, k.headY + 2, "#e0362c");
    k.g.box(-1, 1, k.headY + 3, k.headY + 5, 5, 6, GOLD);
    k.g.box(-4, 4, 5, 5, -2, 2, LAMP);
    k.g.box(-4, 4, 8, 8, -2, 2, LAMP);
  },
  detective(k) {
    hat(k, "#8a6a4a", "#6a4a2a", 3, 5.5);
    k.g.box(-1, 1, k.top - 1, k.top - 1, 5, 7, "#6a4a2a");
    k.g.box(-4, 4, 4, 10, -2, 2, "#b08a5a");
    inHand(k, () => {
      k.g.box(6, 6, 4, 7, 1, 1, WOOD);
      k.g.wheel(6, 9, 1, 1, 1.5, RIM, GLASS);
    });
  },
  pilot(k) {
    k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, "#8a5a3c", true);
    k.g.box(-4, 4, k.top - 1, k.top - 1, 5, 6, BLACK);
    for (const sx of [-2, 2]) k.g.set(sx, k.top - 1, 7, GLASS);
    k.g.part("scarf", { pivot: [3, 10, -3], anim: { kind: "wave", amp: .8, speed: 7 } }, () => k.g.box(-6, 3, 10, 10, -3, -3, WHITE));
  },
  inventor(k) {
    k.g.box(-5, 5, k.top - 2, k.top - 2, -5, 6, "#6a5a4a");
    for (const sx of [-2, 2]) k.g.set(sx, k.top - 2, 7, LAMP);
    k.g.part("gear", { pivot: [0, 8, -4], anim: { kind: "spin", axis: "z", speed: 2 } }, () => {
      k.g.wheel(0, 8, -4, -4, 3, RIM, IRON);
      for (const [x, y] of [[0, 4], [0, -4], [4, 0], [-4, 0]]) k.g.set(x, 8 + y, -4, RIM);
    });
    inHand(k, () => k.g.box(6, 6, 4, 9, 1, 1, IRON));
  },
  archaeologist(k) {
    hat(k, "#c8a46a", "#a8844a", 2, 7);
    k.g.box(-4, 4, k.top, k.top, -4, 4, "#6a4a2a");
    inHand(k, () => {
      k.g.box(6, 6, 4, 8, 1, 1, WOOD);
      k.g.box(6, 6, 9, 10, 1, 1, FLAME);
    });
    k.g.emit({ at: [6, 11, 1], dir: [0, 2, 0], spread: .4, rate: 12, life: .4, size: .3, grow: .2, colors: [FLAME, LAMP], glow: true });
  },
  sailor(k) {
    k.g.disc(0, 0, 5, k.top - 1, k.top, HAT_WHITE);
    k.g.box(-1, 1, k.top, k.top, 4, 5, "#2a4a9a");
    k.g.box(-4, 4, 9, 10, -3, -3, "#2a4a9a");
    k.g.box(-2, 2, 8, 9, 3, 3, "#2a4a9a");
  },
  explorer(k) {
    hat(k, "#e8d8a8", "#c8b888", 3, 7);
    k.g.box(-4, 4, k.top, k.top, -4, 4, "#6b8a3a");
    k.g.box(-2, 2, 8, 8, 3, 4, BLACK);
    k.g.box(-2, -1, 8, 8, 5, 5, GLASS);
    k.g.box(1, 2, 8, 8, 5, 5, GLASS);
  },
  elf(k) {
    for (const sx of [-1, 1]) k.g.line([sx * 5, k.headY, 0], [sx * 8, k.headY + 3, 0], k.skin);
    k.g.cone(0, 0, 5, k.top - 1, 6, LEAF);
    k.g.part("bell", { pivot: [0, k.top + 5, 0], anim: { kind: "swing", axis: "z", amp: .4, speed: 4 } }, () => k.g.set(2, k.top + 5, 0, GOLD));
  },
  dwarf(k) {
    k.g.ellipsoid(0, 10, 3, 4, 4, 2, "#b8622a");
    k.g.box(-1, 1, 6, 7, 4, 5, "#b8622a");
    k.g.ellipsoid(0, k.headY + 2, 0, 6, 4, 6, RIM, true);
    k.g.set(0, k.top + 2, 0, GOLD);
    k.g.part("pick", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "z", amp: .5, speed: 3 } }, () => {
      k.g.box(6, 6, 4, 11, 1, 1, WOOD);
      k.g.box(4, 8, 12, 12, 1, 1, IRON);
    });
  },
  vampire(k) {
    k.g.part("cape", { pivot: [0, 11, -3], anim: { kind: "swing", axis: "x", amp: .1, speed: 1.6 } }, () => {
      k.g.box(-6, 6, 1, 11, -3, -3, BLACK);
      k.g.box(-6, 6, 1, 6, -3, -3, RED);
      k.g.box(-6, -5, 11, 13, -2, 2, RED);
      k.g.box(5, 6, 11, 13, -2, 2, RED);
    });
    k.g.set(-1, 12, 6, WHITE);
    k.g.set(1, 12, 6, WHITE);
    k.g.emit({ at: [0, k.top + 4, 0], area: [16, 4, 4], dir: [1.5, .5, 0], spread: 1, rate: 1.5, life: 2.4, size: .35, grow: 1, colors: [BLACK] });
  },
  mummy(k) {
    for (const cell of [...k.g.cells.values()]) if (cell.p === "" && (cell.y + cell.x) % 3 === 0 && cell.c !== "#16132b") k.g.set(cell.x, cell.y, cell.z, shade(String(k.skin), .82));
    k.g.part("strip", { pivot: [4, 10, 2], anim: { kind: "wave", amp: .6, speed: 4 } }, () => k.g.box(5, 9, 10, 10, 2, 2, String(k.skin) as Paint));
  },
  "robot-dino"(k) {
    k.g.part("tail", { pivot: [0, 4, -3], anim: { kind: "swing", axis: "y", amp: .3, speed: 3 } }, () => {
      k.g.box(-2, 2, 3, 5, -6, -3, k.skin);
      k.g.box(-1, 1, 2, 3, -9, -7, k.skin);
    });
    for (let y = 6; y <= k.top + 1; y += 2) k.g.set(0, y, y > 10 ? -5 : -3, LAMP);
  },
  phoenix(k) {
    for (const sx of [-1, 1]) k.g.part(`wing${sx}`, { pivot: [sx * 4, 9, -2], anim: { kind: "swing", axis: "z", amp: .35, speed: 5, phase: sx > 0 ? 0 : Math.PI } }, () => {
      for (let i = 0; i < 5; i++) k.g.box(sx * (5 + i), sx * (5 + i), 7 + Math.floor(i / 2), 11 - Math.floor(i / 3), -2, -2, i % 2 ? FLAME : LAMP);
    });
    k.g.emit({ at: [0, k.top + 2, 0], area: [6, 2, 4], dir: [0, 3, 0], spread: 1, rate: 16, life: .5, size: .35, grow: .2, colors: [FLAME, LAMP, RED], glow: true });
  },
  cosmic(k) {
    helmet(k, "#3a2a6a");
    k.g.emit({ at: [0, 12, 0], area: [16, 18, 10], dir: [0, 0, 0], spread: .3, rate: 8, life: 1.4, size: .22, grow: 0, colors: [WHITE, LAMP, "#b8c1ff"], glow: true });
  },
  piratka(k) {
    hat(k, BLACK, BLACK, 2, 6.5);
    k.g.part("feather", { pivot: [2, k.top + 2, 0], anim: { kind: "swing", axis: "z", amp: .25, speed: 3 } }, () => k.g.line([2, k.top + 2, 0], [5, k.top + 6, -1], RED));
    inHand(k, () => {
      k.g.box(6, 6, 5, 12, 1, 1, RIM);
      k.g.box(5, 7, 5, 5, 1, 1, GOLD);
    });
  },
  kosmonautka(k) {
    helmet(k, HAT_WHITE);
    k.g.box(-3, 3, 5, 10, -4, -3, HAT_WHITE);
    k.g.part("lights", { pivot: [0, 8, 3], anim: { kind: "blink", speed: 3 }, glow: true }, () => {
      k.g.set(-1, 8, 3, RED);
      k.g.set(1, 8, 3, "#3ddc97");
    });
    k.g.part("antenna", { pivot: [3, k.top + 1, 0], anim: { kind: "swing", axis: "z", amp: .3, speed: 4 } }, () => {
      k.g.box(3, 3, k.top + 1, k.top + 3, 0, 0, IRON);
      k.g.set(3, k.top + 4, 0, LAMP);
    });
  },
};

const shade = (hex: string, k: number): Paint => {
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))).toString(16).padStart(2, "0");
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

/** Postavička z kostek podle vlastností SVG avatara (pro avatary bez 3D modelu); kouká ve směru +z. */
export function buildAvatarFigure(t: FigureTraits): FormModel {
  const g = new Grid();
  const skin = t.skin as Paint, cloth = t.bg as Paint, clothDark = shade(t.bg, .62), skinDark = shade(t.skin, .7);
  const EYE = "#16132b", MOUTH = "#6b1f2a";
  const headY = 15;
  if (t.head === "ghost") {
    g.ellipsoid(0, headY, 0, 5, 5, 5, skin);
    for (let y = 3; y < headY; y++) g.disc(0, 0, 4.5 - (headY - y) * .05, y, y, skin);
    for (const x of [-3, 0, 3]) g.box(x, x + 1, 1, 2, -2, 2, skin);
    g.part("arms", { pivot: [0, 9, 0], anim: { kind: "swing", axis: "z", amp: .12, speed: 2 } }, () => {
      g.box(-7, -5, 8, 9, -1, 1, skin);
      g.box(5, 7, 8, 9, -1, 1, skin);
    });
  } else {
    if (!LEGLESS.has(t.id ?? "")) {
      g.box(-3, -1, 0, 3, -1, 1, clothDark);
      g.box(1, 3, 0, 3, -1, 1, clothDark);
      g.box(-3, -1, 0, 0, -1, 2, "#2a2340");
      g.box(1, 3, 0, 0, -1, 2, "#2a2340");
    }
    g.box(-4, 4, 4, 10, -2, 2, cloth);
    g.box(-4, 4, 4, 4, -2, 2, clothDark);
    g.box(-1, 1, 6, 9, 3, 3, shade(t.bg, 1.35));
    g.part("arms", { pivot: [0, 9, 0], anim: { kind: "swing", axis: "x", amp: .08, speed: 2.4 } }, () => {
      g.box(-6, -5, 5, 9, -1, 1, cloth);
      g.box(5, 6, 5, 9, -1, 1, cloth);
      g.box(-6, -5, 4, 4, -1, 1, skin);
      g.box(5, 6, 4, 4, -1, 1, skin);
    });
    if (t.head === "box") g.box(-5, 5, 11, 20, -4, 4, skin);
    else g.ellipsoid(0, headY, 0, 5, 5, 5, skin);
  }
  if (t.ears === "hair") g.ellipsoid(0, headY + 1, -1, 5, 5, 5, (x, y, z) => (z > 3 && y < 3 ? skin : clothDark), true);
  const face = t.head === "box" ? 5 : 6;
  // Oči a pusa leží na přední ploše hlavy; u kulaté hlavy o kostku blíž ke středu po stranách.
  const front = (x: number, y: number, c: Paint) => {
    let z = face;
    while (z > 0 && !g.has(x, y, z)) z--;
    g.set(x, y, z, c);
  };
  if (t.eyes === "visor") for (let x = -4; x <= 4; x++) for (const y of [16, 17]) front(x, y, "#7fd8ff");
  else if (t.eyes === "one") {
    for (const [x, y] of [[-1, 16], [0, 16], [1, 16], [0, 17], [0, 15]]) front(x, y, WHITE);
    front(0, 16, EYE);
  } else if (t.eyes === "big") for (const sx of [-2, 2]) {
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) front(sx + x - (sx < 0 ? 1 : 0), 16 + y, WHITE);
    front(sx, 16, EYE);
  } else if (t.eyes === "sleepy") for (const sx of [-2, 2]) {
    front(sx - 1, 16, EYE);
    front(sx, 16, EYE);
  } else if (t.eyes === "goggles") for (const sx of [-2, 2]) {
    for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) front(sx + x, 16 + y, LAMP);
    front(sx, 16, GLASS);
  } else for (const sx of [-2, 2]) front(sx, 16, EYE);
  if (t.mouth === "open" || t.mouth === "teeth") {
    for (const x of [-1, 0, 1]) front(x, 12, MOUTH);
    for (const x of [-1, 0, 1]) front(x, 13, t.mouth === "teeth" ? WHITE : MOUTH);
  } else if (t.mouth === "flat") for (const x of [-1, 0, 1]) front(x, 13, EYE);
  else if (t.mouth === "cat") for (const [x, y] of [[-2, 13], [-1, 12], [0, 13], [1, 12], [2, 13]]) front(x, y, EYE);
  else for (const [x, y] of [[-2, 13], [-1, 12], [0, 12], [1, 12], [2, 13]]) front(x, y, EYE);
  for (const sx of [-3, 3]) front(sx, 14, shade(t.skin.startsWith("#") ? t.skin : "#ffb26b", .85));
  const top = t.head === "box" ? 20 : headY + 5;
  if (t.ears === "cat" || t.ears === "fox") for (const sx of [-1, 1]) {
    g.box(sx * 4 - 1, sx * 4 + 1, top, top, -1, 1, skin);
    g.box(sx * 4 - (sx < 0 ? 1 : 0), sx * 4 + (sx > 0 ? 1 : 0), top + 1, top + 1, 0, 0, skin);
    g.set(sx * 4 + sx, top + 2, 0, t.ears === "fox" ? "#2a2340" : skin);
  } else if (t.ears === "bear") for (const sx of [-1, 1]) g.box(sx * 4 - 1, sx * 4 + 1, top - 1, top + 1, -1, 0, skinDark);
  else if (t.ears === "antenna") g.part("antenna", { pivot: [0, top, 0], anim: { kind: "swing", axis: "z", amp: .25, speed: 3 } }, () => {
    g.box(0, 0, top, top + 3, 0, 0, IRON);
    g.box(-1, 1, top + 4, top + 5, -1, 1, LAMP);
  });
  else if (t.ears === "horns") for (const sx of [-1, 1]) {
    g.box(sx * 4, sx * 4, top - 1, top + 1, 0, 0, "#f6f1e4");
    g.set(sx * 5, top + 2, 0, "#f6f1e4");
  } else if (t.ears === "crown") {
    g.disc(0, 0, 3.5, top, top, LAMP);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.set(Math.round(Math.cos(a) * 3), top + 1, Math.round(Math.sin(a) * 3), i % 2 ? LAMP : RED);
    }
  } else if (t.ears === "band") for (let a = 0; a < 24; a++) {
    const r = t.head === "box" ? 0 : 5.4;
    if (t.head === "box") break;
    g.set(Math.round(Math.cos(a / 24 * Math.PI * 2) * r), headY + 3, Math.round(Math.sin(a / 24 * Math.PI * 2) * r), RED);
  }
  if (t.ears === "band" && t.head === "box") g.box(-5, 5, 18, 18, -4, 4, RED);
  const kit = t.id ? FIGURE_KITS[t.id] : undefined;
  kit?.({ g, skin, cloth, clothDark, top, headY, box: t.head === "box" });
  return g.model();
}

export function buildFormModel(form: AvatarForm): FormModel {
  const g = new Grid();
  BUILDERS[form.kind](g, form.options ?? {});
  return g.model();
}
