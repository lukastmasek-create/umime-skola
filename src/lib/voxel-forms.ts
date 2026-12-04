// Proměny 3D postav: každý avatar se dá rozpadnout na kostičky a složit v předmět, vozidlo nebo stavbu.
// Tvary jsou čistá data v mřížce (x = dopředu, y = nahoru, z = do strany), barvy jsou role z palety postavy
// (main, second, accent, light, dark), nebo pevné barvy materiálů jako pneumatiky a sklo.
// Kostička má velikost jako při rozpadu postavy (velikost postavy / 23), proto mají tvary kolem 20–24 kostek.

export type FormRole = "main" | "second" | "accent" | "light" | "dark";
export type FormCell = { x: number; y: number; z: number; c: FormRole | `#${string}` };
export type FormMotion = "drive" | "hover" | "spin" | "still";
export type FormKind =
  | "car"
  | "plane"
  | "rocket"
  | "ufo"
  | "ship"
  | "submarine"
  | "tower"
  | "castle"
  | "house"
  | "igloo"
  | "treehouse"
  | "mushroom"
  | "carriage"
  | "anvil";

type FormOptions = { ears?: boolean; tail?: boolean; haunted?: boolean };
export type AvatarForm = { kind: FormKind; options?: FormOptions };

// Postava → co z ní vznikne. Avatary bez 3D modelu se nemění.
const AVATAR_FORMS: Record<string, AvatarForm> = {
  fox: { kind: "car", options: { ears: true, tail: true } },
  cat: { kind: "car", options: { ears: true, tail: true } },
  robopes: { kind: "car", options: { ears: true } },
  owl: { kind: "plane" },
  "comet-rider": { kind: "plane" },
  robot: { kind: "rocket" },
  astronaut: { kind: "rocket" },
  "star-wanderer": { kind: "rocket" },
  alien: { kind: "ufo" },
  pirate: { kind: "ship" },
  "coral-guardian": { kind: "ship" },
  zralok: { kind: "submarine" },
  "pearl-diver": { kind: "submarine" },
  wizard: { kind: "tower" },
  carodejnice: { kind: "tower" },
  "moon-witch": { kind: "tower" },
  "dragon-mage": { kind: "tower" },
  dragon: { kind: "castle" },
  princ: { kind: "castle" },
  "royal-guard": { kind: "castle" },
  panda: { kind: "house" },
  ghost: { kind: "house", options: { haunted: true } },
  winter: { kind: "igloo" },
  "forest-spirit": { kind: "treehouse" },
  veverka: { kind: "treehouse" },
  skritek: { kind: "mushroom" },
  "amber-druid": { kind: "mushroom" },
  pumpkin: { kind: "carriage" },
  blacksmith: { kind: "anvil" },
};

export function getAvatarForm(id: string | null | undefined): AvatarForm | null {
  return (id && AVATAR_FORMS[id]) || null;
}

/** Natočení tvaru kolem svislé osy, aby byl vidět ze tří čtvrtin. */
export const FORM_YAW: Record<FormKind, number> = {
  car: -0.55, plane: -0.55, rocket: 0.4, ufo: 0, ship: -0.55, submarine: -0.55, tower: 0.35,
  castle: 0.35, house: 0.45, igloo: 0.5, treehouse: 0.4, mushroom: 0.35, carriage: -0.55, anvil: -0.5,
};

export const FORM_MOTION: Record<FormKind, FormMotion> = {
  car: "drive", plane: "hover", rocket: "hover", ufo: "spin", ship: "drive", submarine: "hover", tower: "still",
  castle: "still", house: "still", igloo: "still", treehouse: "still", mushroom: "still", carriage: "drive", anvil: "still",
};

const TIRE = "#1d1830", RIM = "#cfc8e4", GLASS = "#7fb8ff", LAMP = "#ffd24d", RED = "#ff5a5a", FLAME = "#ff8a3d";
const WOOD = "#8a5a3c", STONE = "#a6a2bd", STONE_DARK = "#7c7896", SNOW = "#eef4ff", ICE = "#c9dcf2", LEAF = "#4fb35f", IRON = "#5d5a73";

type Paint = FormCell["c"];

class Grid {
  cells = new Map<string, FormCell>();
  set(x: number, y: number, z: number, c: Paint) {
    this.cells.set(`${x},${y},${z}`, { x, y, z, c });
  }
  has(x: number, y: number, z: number) {
    return this.cells.has(`${x},${y},${z}`);
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: Paint) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c);
  }
  /** Svislý válec (kruh v rovině XZ). */
  disc(cx: number, cz: number, r: number, y0: number, y1: number, c: Paint) {
    const ri = Math.ceil(r);
    for (let x = -ri; x <= ri; x++) for (let z = -ri; z <= ri; z++)
      if (x * x + z * z <= r * r + r * 0.6) for (let y = y0; y <= y1; y++) this.set(cx + x, y, cz + z, c);
  }
  /** Kužel od poloměru r dole až do špičky. */
  cone(cx: number, cz: number, r: number, y0: number, height: number, c: Paint) {
    for (let i = 0; i < height; i++) this.disc(cx, cz, r * (1 - i / height), y0 + i, y0 + i, c);
  }
  /** Kolo v rovině XY (osa podél z). */
  wheel(cx: number, cy: number, z0: number, z1: number, r: number, c: Paint, hub: Paint) {
    const ri = Math.ceil(r);
    for (let x = -ri; x <= ri; x++) for (let y = -ri; y <= ri; y++) {
      const d = x * x + y * y;
      if (d <= r * r + r * 0.6) for (let z = z0; z <= z1; z++) this.set(cx + x, cy + y, z, d <= 1 ? hub : c);
    }
  }
  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, c: Paint | ((x: number, y: number, z: number) => Paint), upper = false) {
    for (let x = -Math.ceil(rx); x <= rx; x++) for (let y = upper ? 0 : -Math.ceil(ry); y <= ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++)
      if ((x / (rx + .5)) ** 2 + (y / (ry + .5)) ** 2 + (z / (rz + .5)) ** 2 <= 1)
        this.set(cx + x, cy + y, cz + z, typeof c === "function" ? c(x, y, z) : c);
  }
  /** Jen kostky na povrchu, vycentrované v x a z, spodek na y = 0. */
  surface(): FormCell[] {
    const all = [...this.cells.values()];
    const shell = all.filter(({ x, y, z }) =>
      !this.has(x + 1, y, z) || !this.has(x - 1, y, z) || !this.has(x, y + 1, z) || !this.has(x, y - 1, z) || !this.has(x, y, z + 1) || !this.has(x, y, z - 1));
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, z0 = Infinity, z1 = -Infinity;
    for (const v of shell) {
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    return shell.map((v) => ({ ...v, x: v.x - cx, y: v.y - y0, z: v.z - cz }));
  }
}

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
    for (const x of [1, 11]) for (const [z0, z1] of [[-1, 0], [6, 7]]) g.wheel(x, 1, z0, z1, 1.5, TIRE, RIM);
    g.box(16, 16, 1, 3, 1, 5, "light");
    g.box(17, 17, 3, 3, 3, 3, "dark");
    g.box(15, 15, 3, 3, 0, 1, LAMP);
    g.box(15, 15, 3, 3, 5, 6, LAMP);
    g.box(-3, -3, 3, 3, 0, 1, RED);
    g.box(-3, -3, 3, 3, 5, 6, RED);
    if (o.ears) for (const z of [1, 5]) {
      g.set(4, 8, z, "main");
      g.set(4, 9, z, "dark");
    }
    if (o.tail) {
      g.box(-4, -3, 5, 6, 2, 4, "main");
      g.box(-6, -5, 6, 7, 2, 4, "light");
    }
  },
  plane(g) {
    g.box(-8, 8, 3, 5, -1, 1, "main");
    g.box(9, 10, 3, 5, -1, 1, "second");
    g.box(-2, 3, 4, 4, -10, 10, "main");
    g.box(-2, 3, 4, 4, -10, -9, "accent");
    g.box(-2, 3, 4, 4, 9, 10, "accent");
    g.box(-9, -6, 6, 9, 0, 0, "second");
    g.box(-9, -6, 5, 5, -4, 4, "main");
    g.box(3, 6, 6, 6, -1, 1, GLASS);
    g.box(-6, 6, 4, 4, -2, -2, "light");
    g.box(-6, 6, 4, 4, 2, 2, "light");
    g.box(11, 11, 1, 7, 0, 0, "dark");
    g.box(11, 11, 4, 4, -3, 3, "dark");
    g.set(11, 4, 0, LAMP);
    for (const z of [-3, 3]) {
      g.box(2, 2, 1, 2, z, z, "dark");
      g.wheel(2, 0, z, z, 0.7, TIRE, TIRE);
    }
    g.box(-8, -8, 1, 2, 0, 0, "dark");
  },
  rocket(g) {
    g.disc(0, 0, 3, 4, 15, "main");
    g.disc(0, 0, 3, 8, 8, "light");
    g.disc(0, 0, 3, 14, 14, "second");
    g.cone(0, 0, 3, 16, 6, "second");
    g.set(0, 22, 0, "accent");
    g.box(-1, 1, 11, 12, 3, 3, GLASS);
    g.box(-1, 1, 10, 10, 3, 3, "light");
    g.box(-1, 1, 13, 13, 3, 3, "light");
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let i = 0; i < 3; i++) g.box(x * (4 + i), x * (4 + i), 2, 7 - i * 2, z * (4 + i), z * (4 + i), "accent");
    }
    g.disc(0, 0, 2, 2, 3, "dark");
    g.disc(0, 0, 1, 0, 1, FLAME);
    g.set(0, 0, 0, LAMP);
  },
  ufo(g) {
    g.disc(0, 0, 10, 5, 5, "second");
    g.disc(0, 0, 8, 4, 4, "dark");
    g.disc(0, 0, 8, 6, 6, "main");
    g.ellipsoid(0, 7, 0, 4, 4, 4, GLASS, true);
    g.ellipsoid(0, 7, 0, 2, 3, 2, "main", true);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.set(Math.round(Math.cos(a) * 9), 5, Math.round(Math.sin(a) * 9), i % 2 ? LAMP : "accent");
    }
    for (const [x, z] of [[5, 5], [-5, 5], [5, -5], [-5, -5]]) {
      g.box(x, x, 1, 3, z, z, "dark");
      g.set(x, 0, z, "light");
    }
    g.disc(0, 0, 2, 3, 3, LAMP);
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
    g.box(1, 1, 8, 17, -5, 5, "light");
    g.box(1, 1, 11, 13, -5, 5, "second");
    g.box(-6, -6, 7, 13, 0, 0, WOOD);
    g.box(-5, -5, 8, 12, -3, 3, "light");
    g.box(-3, 0, 18, 19, 0, 0, "accent");
    g.box(-9, -6, 6, 8, -3, 3, "second");
    g.box(-8, -7, 7, 7, 4, 4, GLASS);
    g.box(-8, -7, 7, 7, -4, -4, GLASS);
  },
  submarine(g) {
    g.box(-9, 9, 2, 7, -3, 3, "main");
    g.box(-11, -10, 3, 6, -2, 2, "main");
    g.box(10, 11, 3, 6, -2, 2, "main");
    g.box(12, 12, 4, 5, -1, 1, "second");
    g.box(-9, 9, 2, 2, -3, 3, "second");
    g.box(-2, 3, 8, 10, -1, 1, "second");
    g.box(2, 2, 11, 13, 0, 0, "dark");
    g.box(3, 4, 13, 13, 0, 0, "dark");
    for (const x of [-6, -2, 2, 6]) {
      g.set(x, 5, -3, GLASS);
      g.set(x, 5, 3, GLASS);
    }
    g.box(-1, 2, 9, 9, -1, -1, GLASS);
    g.box(-1, 2, 9, 9, 1, 1, GLASS);
    g.box(-13, -12, 4, 5, -3, 3, "dark");
    g.box(-13, -12, 1, 8, 0, 0, "dark");
    g.box(-11, -9, 8, 8, 0, 0, "accent");
    g.box(-11, -9, 4, 4, -5, 5, "accent");
    g.box(-4, -4, 0, 1, 0, 0, "dark");
    g.box(4, 4, 0, 1, 0, 0, "dark");
    g.box(-5, 5, 0, 0, 0, 0, "dark");
  },
  tower(g) {
    g.disc(0, 0, 4, 0, 14, STONE);
    for (const y of [4, 9, 14]) g.disc(0, 0, 4, y, y, "second");
    g.disc(0, 0, 5, 15, 15, "main");
    g.cone(0, 0, 5, 16, 8, "main");
    g.disc(0, 0, 5, 16, 16, "light");
    g.set(0, 24, 0, LAMP);
    g.set(0, 25, 0, LAMP);
    g.box(-1, 1, 0, 3, 4, 4, WOOD);
    g.set(0, 3, 4, "dark");
    g.box(-1, 1, 7, 8, 4, 4, GLASS);
    g.box(-1, 1, 11, 12, -4, -4, GLASS);
    g.box(3, 4, 11, 12, 1, 2, GLASS);
    g.box(-4, -3, 6, 7, -1, 0, GLASS);
    g.box(1, 2, 0, 0, -3, -2, "accent");
  },
  castle(g) {
    g.box(-8, 8, 0, 8, -6, 6, STONE);
    for (let x = -8; x <= 8; x += 2) for (const z of [-6, 6]) g.set(x, 9, z, STONE_DARK);
    for (let z = -6; z <= 6; z += 2) for (const x of [-8, 8]) g.set(x, 9, z, STONE_DARK);
    for (const [x, z] of [[-8, -6], [8, -6], [-8, 6], [8, 6]]) {
      g.disc(x, z, 2, 0, 12, STONE_DARK);
      g.cone(x, z, 3, 13, 5, "main");
      g.box(x, x, 18, 20, z, z, "dark");
      g.box(x + 1, x + 2, 19, 20, z, z, "accent");
    }
    g.box(-2, 2, 0, 4, 6, 6, WOOD);
    g.box(-1, 1, 5, 5, 6, 6, WOOD);
    g.box(-2, 2, 2, 2, 6, 6, "dark");
    g.box(-1, 1, 6, 8, 7, 7, "main");
    g.set(0, 7, 7, "accent");
    for (const x of [-5, 5]) g.box(x, x, 5, 6, 6, 6, GLASS);
    g.box(-3, 3, 9, 13, -3, 3, "second");
    g.cone(0, 0, 3.5, 14, 5, "main");
    g.box(0, 0, 19, 21, 0, 0, "dark");
    g.box(1, 3, 20, 21, 0, 0, LAMP);
  },
  house(g, o) {
    const wall = o.haunted ? "second" : "light";
    const roof = o.haunted ? "dark" : "main";
    const window = o.haunted ? LAMP : GLASS;
    g.box(-6, 6, 0, 6, -5, 5, wall);
    for (let i = 0; i <= 6; i++) g.box(-7, 7, 7 + i, 7 + i, -6 + i, 6 - i, roof);
    g.box(-7, 7, 7, 7, -6, -6, "accent");
    g.box(-7, 7, 7, 7, 6, 6, "accent");
    g.box(-1, 1, 0, 3, 5, 5, WOOD);
    g.set(1, 2, 5, LAMP);
    for (const x of [-4, 4]) g.box(x - 1, x, 3, 4, 5, 5, window);
    for (const z of [-2, 2]) g.box(6, 6, 3, 4, z - 1, z, window);
    g.box(3, 4, 9, 14, -3, -2, o.haunted ? STONE_DARK : "second");
    g.box(-6, 6, 0, 0, -5, 5, o.haunted ? STONE_DARK : "second");
    if (o.haunted) {
      g.set(-5, 13, 0, "light");
      g.box(-5, -5, 14, 15, 0, 0, "light");
    }
  },
  igloo(g) {
    g.ellipsoid(0, 0, 0, 8, 8, 8, (x, y, z) => ((y % 3 === 0 || (x + z + (y % 6 < 3 ? 0 : 2)) % 4 === 0) ? ICE : SNOW), true);
    g.box(-3, 3, 0, 5, 6, 11, SNOW);
    g.box(-3, 3, 5, 5, 6, 11, ICE);
    g.box(-2, 2, 0, 3, 11, 11, "dark");
    g.box(0, 0, 9, 13, 0, 0, WOOD);
    g.box(1, 3, 12, 13, 0, 0, "main");
    g.box(1, 2, 11, 11, 0, 0, "second");
    g.box(-8, -7, 0, 1, 4, 5, "main");
    g.set(-7, 2, 4, "accent");
  },
  treehouse(g) {
    g.box(-1, 1, 0, 13, -1, 1, WOOD);
    g.box(-2, 2, 0, 0, -2, 2, WOOD);
    g.box(-5, 5, 8, 8, -4, 4, WOOD);
    g.box(-3, 3, 9, 12, -2, 3, "second");
    for (let i = 0; i <= 4; i++) g.box(-4 + i, 4 - i, 13 + i, 13 + i, -3, 4, "main");
    g.box(-1, 0, 9, 11, 3, 3, WOOD);
    g.box(2, 2, 10, 11, 3, 3, GLASS);
    g.ellipsoid(0, 20, 0, 8, 4, 7, (x, y, z) => ((x * 3 + y * 5 + z * 7) % 5 === 0 ? "accent" : LEAF));
    for (let y = 1; y <= 7; y += 2) g.box(3, 4, y, y, 1, 1, WOOD);
    g.box(3, 3, 1, 8, 2, 2, WOOD);
    g.box(5, 5, 7, 8, -4, -4, WOOD);
    g.box(-5, -5, 7, 8, 4, 4, WOOD);
  },
  mushroom(g) {
    g.disc(0, 0, 4, 0, 8, "light");
    g.ellipsoid(0, 9, 0, 8, 6, 8, (x, y, z) => ((Math.abs(x) % 5 === 2 && Math.abs(z) % 5 === 1) || (y > 4 && (x + z) % 4 === 0) ? "light" : "main"), true);
    g.disc(0, 0, 8, 9, 9, "second");
    g.box(-1, 1, 0, 3, 4, 4, WOOD);
    g.set(1, 2, 4, LAMP);
    g.box(2, 3, 5, 6, 3, 3, GLASS);
    g.box(-3, -2, 5, 6, 3, 3, GLASS);
    g.box(-2, 2, 0, 0, 5, 6, STONE);
    g.box(5, 6, 0, 2, 3, 4, LEAF);
    g.box(-6, -5, 0, 1, -3, -2, LEAF);
  },
  carriage(g) {
    g.ellipsoid(0, 8, 0, 7, 5, 5, (x) => (Math.abs(x) % 3 === 0 ? "second" : "main"));
    g.box(-1, 0, 14, 16, 0, 0, LEAF);
    g.box(1, 2, 15, 15, 0, 1, LEAF);
    g.box(-1, 1, 7, 9, 5, 5, GLASS);
    g.box(-2, 2, 6, 6, 5, 5, LAMP);
    g.box(-2, 2, 10, 10, 5, 5, LAMP);
    g.box(-2, 2, 7, 9, -5, -5, GLASS);
    g.box(-6, 6, 3, 3, -1, 1, "dark");
    for (const x of [-5, 5]) for (const [z0, z1] of [[-6, -5], [5, 6]]) g.wheel(x, 3, z0, z1, 3, LAMP, "accent");
    g.box(7, 9, 4, 4, -1, 1, "dark");
    g.box(9, 9, 5, 7, -1, 1, "dark");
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
    g.box(-3, -3, 11, 19, 6, 6, WOOD);
    g.box(-5, -1, 18, 21, 5, 7, "main");
    g.box(-5, -1, 21, 21, 5, 7, "light");
    g.box(-2, 1, 11, 12, -1, 1, FLAME);
    g.set(0, 13, 0, LAMP);
    g.set(-1, 14, 0, LAMP);
  },
};

export function buildFormCells(form: AvatarForm): FormCell[] {
  const g = new Grid();
  BUILDERS[form.kind](g, form.options ?? {});
  return g.surface();
}
