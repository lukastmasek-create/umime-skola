import * as THREE from "three";

// Voxelové modely pro 3D Obranu galaxie. Vetřelci vznikají z pixelových předloh (dvě pózy jako ve starých
// automatech): okraj je tenký, střed se „nafoukne“ do hloubky a oči i pusa leží jen na přední vrstvě.
// Světlo a stíny koutů jsou zapečené v barvách vrcholů, takže scéna nepotřebuje žádná světla ani stínové mapy.

export type Cell = { x: number; y: number; z: number; color: THREE.Color };
export type VoxelModel = { geometry: THREE.BufferGeometry; cells: Cell[]; unit: number };

// Směr, dva vektory hrany a jas stěny (nahoře teplé světlo, po stranách a zespodu tma).
const FACES: { n: [number, number, number]; u: [number, number, number]; v: [number, number, number]; light: number }[] = [
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0], light: 1.12 },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], light: 0.4 },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], light: 0.88 },
  { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0], light: 0.5 },
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1], light: 0.62 },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], light: 0.72 },
];
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;

type Paint = (x: number, y: number, z: number) => string | null;

/** Kostky `paint(x, y, z)` v mřížce w × h × d jako jedna síť, vystředěná kolem počátku. */
export function buildVoxels(w: number, h: number, d: number, unit: number, paint: Paint): VoxelModel {
  const palette = new Map<string, THREE.Color>();
  const grid: (THREE.Color | null)[] = new Array(w * h * d).fill(null);
  const at = (x: number, y: number, z: number) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? null : grid[x + w * (y + h * z)]);
  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const hex = paint(x, y, z);
        if (!hex) continue;
        let c = palette.get(hex);
        if (!c) palette.set(hex, (c = new THREE.Color(hex)));
        grid[x + w * (y + h * z)] = c;
      }

  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  const cells: Cell[] = [];
  const half = unit / 2;
  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const c = at(x, y, z);
        if (!c) continue;
        const cx = (x - (w - 1) / 2) * unit;
        const cy = (y - (h - 1) / 2) * unit;
        const cz = (z - (d - 1) / 2) * unit;
        let shown = false;
        for (const { n, u, v, light } of FACES) {
          if (at(x + n[0], y + n[1], z + n[2])) continue;
          shown = true;
          const base = pos.length / 3;
          for (const [a, b] of CORNERS) {
            pos.push(
              cx + (n[0] + u[0] * a + v[0] * b) * half,
              cy + (n[1] + u[1] * a + v[1] * b) * half,
              cz + (n[2] + u[2] * a + v[2] * b) * half,
            );
            // Stín v koutech: sousedé o vrstvu výš přitmí roh stěny.
            const side1 = at(x + n[0] + u[0] * a, y + n[1] + u[1] * a, z + n[2] + u[2] * a) ? 1 : 0;
            const side2 = at(x + n[0] + v[0] * b, y + n[1] + v[1] * b, z + n[2] + v[2] * b) ? 1 : 0;
            const l = light * (1 - 0.16 * (side1 + side2));
            col.push(c.r * l, c.g * l, c.b * l);
          }
          index.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
        if (shown) cells.push({ x: cx, y: cy, z: cz, color: c });
      }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geometry.setIndex(index);
  return { geometry, cells, unit };
}

/** Pixelová předloha → plastická postava. Písmena z `front` se kreslí jen na přední vrstvu. */
function inflate(rows: string[], colors: Record<string, string>, unit: number, maxDepth: number): VoxelModel {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const solid = (x: number, y: number) => y >= 0 && y < h && (rows[y][x] ?? ".") !== ".";
  const depth = rows.map((row, y) =>
    Array.from({ length: w }, (_, x) => {
      if (!solid(x, y)) return 0;
      let r = 1;
      for (; r < 5; r++) {
        let edge = false;
        for (let k = -r; k <= r && !edge; k++) edge = !solid(x + k, y - r) || !solid(x + k, y + r) || !solid(x - r, y + k) || !solid(x + r, y + k);
        if (edge) break;
      }
      return Math.min(maxDepth, r);
    }),
  );
  const d = maxDepth * 2 - 1;
  return buildVoxels(w, h, d, unit, (x, y, z) => {
    const row = h - 1 - y;
    const r = depth[row][x];
    const off = z - (maxDepth - 1);
    if (!r || Math.abs(off) >= r) return null;
    const ch = rows[row][x];
    if (off === r - 1 || ch === "b" || ch === "d" || ch === "y") return colors[ch] ?? colors.b;
    return colors.b;
  });
}

export const LANE_COLORS = ["#4fa8ff", "#ff8f52", "#ffd23f", "#c98bff"] as const;
const LANE_DARK = ["#2467c9", "#c9552a", "#d1902a", "#8a49d6"] as const;
const LANE_LIGHT = ["#a5d6ff", "#ffc39c", "#fff0a3", "#ead0ff"] as const;

const KYKLOP = [
  ["...y......y...", "...bb....bb...", "....bbbbbb....", "..bbblbbbbbb..", ".bbbwwwwwwbbb.", ".bbwwwwwwwwbb.", ".bbwwwwwwwwbb.", ".bbwwwwwwwwbb.", ".bbbwwwwwwbbb.", ".bbbbbbbbbbbb.", ".bbbmtmmtmbbb.", "..bbbbbbbbbb..", "..bbb.bb.bbb..", "..dd..dd..dd.."],
  ["..y........y..", "...bb....bb...", "....bbbbbb....", "..bbblbbbbbb..", ".bbbwwwwwwbbb.", ".bbwwwwwwwwbb.", ".bbwwwwwwwwbb.", ".bbwwwwwwwwbb.", ".bbbwwwwwwbbb.", ".bbbbbbbbbbbb.", ".bbbmmmmmmbbb.", "..bbbtmmtbbb..", "..bbbbbbbbbb..", ".dd..dd.dd..dd"],
];
const KRAB = [
  [".bb............bb.", "bb.b..ww..ww..b.bb", "bb....ww..ww....bb", "bbbb..bb..bb..bbbb", ".bb..bbbbbbbb..bb.", "..bbbbblbbbbbbbb..", "...bbbbbbbbbbbb...", "...bbbmmmmmmbbb...", "...bbbbttttbbbb...", "..bbbbbbbbbbbbbb..", ".bb.bbbbbbbbbb.bb.", ".d..d.d....d.d..d."],
  ["..b............b..", ".bb...ww..ww...bb.", "bb.b..ww..ww..b.bb", "bbbb..bb..bb..bbbb", ".bb..bbbbbbbb..bb.", "..bbbbblbbbbbbbb..", "...bbbbbbbbbbbb...", "...bbbbbbbbbbbb...", "...bbbmmmmmmbbb...", "..bbbbbbbbbbbbbb..", "..b.bbbbbbbbbb.b..", "..dd..d....d..dd.."],
];
const CHOBOTNICE = [
  ["....bbbbbb....", "...bblbbbbbb..", "..bblbbbbbbbb.", "..bbbbbbbbbbb.", "..bwwwbbwwwbb.", "..bwwwbbwwwbb.", "..bwwwbbwwwbb.", "..bbbbbbbbbbb.", "...bbbmmbbbb..", "..bbbbbbbbbb..", ".bbbbbbbbbbbb.", ".bb.bb..bb.bb.", ".b..b....b..b.", "dd..dd..dd..dd"],
  ["....bbbbbb....", "...bblbbbbbb..", "..bblbbbbbbbb.", "..bbbbbbbbbbb.", "..bwwwbbwwwbb.", "..bwwwbbwwwbb.", "..bwwwbbwwwbb.", "..bbbbbbbbbbb.", "...bbmmmmbbb..", "..bbbbbbbbbb..", ".bbbbbbbbbbbb.", "bb..bb..bb..bb", "b....b..b....b", "dd..dd..dd..dd"],
];

function ufo(frame: number, body: string, dark: string, light: string): VoxelModel {
  const c = 8.5;
  return buildVoxels(18, 11, 18, 0.29, (x, y, z) => {
    const dx = x - c, dz = z - c;
    const r = Math.hypot(dx, dz);
    if (y === 0) return r < 3 ? "#fff7b0" : null;
    if (y === 1) return r < 5.6 ? dark : null;
    if (y === 2) return r < 7.8 ? dark : null;
    if (y === 3) {
      if (r >= 9.1) return null;
      if (r < 7.9) return body;
      const slot = Math.round(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 12);
      return (slot + frame) % 2 ? "#fff7b0" : dark;
    }
    if (y === 4) return r < 7.8 ? (r > 6.3 ? light : body) : null;
    if (y === 5) return r < 5.4 ? light : null;
    // Zelený pilot s velkýma očima kouká z otevřené kabiny.
    const pr = Math.hypot(dx, dz * 1.1);
    const radius = y <= 8 ? 3.9 : y === 9 ? 3.1 : 1.9;
    if (pr >= radius) return null;
    const face = dz > 0 && Math.hypot(dx, dz + 1) * 1 >= radius - 1.1;
    if (face && y >= 7 && y <= 8 && Math.abs(dx) > 0.9 && Math.abs(dx) < 2.8) return "#ffffff";
    if (face && y === 6 && Math.abs(dx) < 1.2) return "#1c5a3a";
    return "#7fe08a";
  });
}

export type AlienModel = { frames: [VoxelModel, VoxelModel]; eyes: { x: number; y: number; z: number; size: number }[]; top: number };

/** Čtyři druhy vetřelců v barvách odpovědí A–D. */
export function buildAliens(): AlienModel[] {
  return [KYKLOP, KRAB, CHOBOTNICE, null].map((maps, i) => {
    const colors = { b: LANE_COLORS[i], d: LANE_DARK[i], l: "#ffffff", w: "#ffffff", m: "#2a1238", t: "#ffffff", y: LANE_LIGHT[i] };
    if (!maps) return { frames: [ufo(0, LANE_COLORS[i], LANE_DARK[i], LANE_LIGHT[i]), ufo(1, LANE_COLORS[i], LANE_DARK[i], LANE_LIGHT[i])], eyes: [{ x: -0.53, y: 0.72, z: 1.0, size: 0.3 }, { x: 0.53, y: 0.72, z: 1.0, size: 0.3 }], top: 1.6 };
    const unit = i === 1 ? 0.31 : 0.34;
    const deep = i === 1 ? 4 : 5;
    const frames = maps.map((rows) => inflate(rows, colors, unit, deep)) as [VoxelModel, VoxelModel];
    const eyes =
      i === 0
        ? [{ x: 0, y: 0.34, z: 1.55, size: 0.95 }]
        : i === 1
          ? [{ x: -0.62, y: 1.25, z: 0.35, size: 0.34 }, { x: 0.62, y: 1.25, z: 0.35, size: 0.34 }]
          : [{ x: -1.02, y: 0.51, z: 1.3, size: 0.42 }, { x: 0.68, y: 0.51, z: 1.3, size: 0.42 }];
    return { frames, eyes, top: (maps[0].length * unit) / 2 };
  });
}

/** Loď hráče, příď míří do −z. */
export function buildShip(): VoxelModel {
  return buildVoxels(23, 7, 22, 0.19, (x, y, z) => {
    const ax = Math.abs(x - 11);
    // trup
    const nose = z < 6 ? Math.floor(z / 2) : 3;
    if (ax <= Math.min(2, nose) && y >= 1 && y <= (z < 4 ? 2 : 3)) {
      if (y === 3 && z >= 6 && z <= 10 && ax <= 1) return "#5fe3ff";
      if (z <= 2) return "#ff5a6b";
      return ax === 2 ? "#b9c8e6" : z === 13 ? "#ffc933" : "#f2f6ff";
    }
    if (y === 4 && ax <= 1 && z >= 7 && z <= 10) return z === 7 ? "#c9f8ff" : "#35b8ef";
    // křídla
    const lead = 7 + Math.floor((ax - 3) * 0.85);
    if (ax >= 3 && ax <= 10 && y === 1 && z >= lead && z <= 17) {
      if (z === lead) return "#8fd0ff";
      if (ax >= 9) return "#ff5a6b";
      return ax === 6 ? "#ffc933" : "#3f6fe0";
    }
    if (ax >= 3 && ax <= 9 && y === 2 && z >= lead + 3 && z <= 15) return ax === 6 ? "#ffc933" : "#5b8cf5";
    // motory a kormidla
    if ((ax === 4 || ax === 5) && y >= 1 && y <= 3 && z >= 13 && z <= 20) return z >= 19 ? "#2b3350" : "#7b89ad";
    if (ax === 3 && y >= 3 && y <= 6 && z >= 14 + (y - 3) && z <= 19) return y === 6 ? "#ff5a6b" : "#3f6fe0";
    return null;
  });
}

/** Vylepšení lodi za sérii: děla po stranách (od ×2) a zlatá křídla (od ×4). */
export function buildShipUpgrade(tier: 1 | 2): VoxelModel {
  if (tier === 1)
    return buildVoxels(23, 4, 14, 0.19, (x, y, z) => {
      const ax = Math.abs(x - 11);
      if ((ax === 8 || ax === 9) && y <= 1 && z >= 3) return z % 4 === 0 ? "#ffc933" : "#7ee0b0";
      return ax === 8 && y === 0 && z < 3 ? "#d8fff0" : null;
    });
  return buildVoxels(33, 5, 16, 0.19, (x, y, z) => {
    const ax = Math.abs(x - 16);
    if (ax < 10) return null;
    const lead = 2 + (ax - 10);
    return y === Math.floor((ax - 10) / 2) && z >= lead && z <= lead + 5 ? (z === lead ? "#fff6c9" : ax % 2 ? "#ffc933" : "#ff9f2e") : null;
  });
}

/** Mateřská loď pro poslední otázku kola. */
export function buildMothership(): VoxelModel {
  const cx = 22.5, cz = 12.5;
  return buildVoxels(46, 13, 26, 0.62, (x, y, z) => {
    const dx = (x - cx) / 23, dz = (z - cz) / 13;
    const r = Math.hypot(dx, dz);
    const top = 5 + Math.round((1 - r) * 6);
    if (r > 1 || y > top || y < 3 - Math.round((1 - r) * 4)) return null;
    if (y > 9) return r < 0.2 ? "#ff5a6b" : "#5a3a86";
    if (r > 0.9) return Math.floor(Math.atan2(dz, dx) * 9) % 2 ? "#ffc933" : "#2b1b4d";
    if ((x + 2) % 7 === 0 || z % 6 === 0) return "#2b1b4d";
    if (y === top && (x * 7 + z * 13) % 17 === 0) return "#7ee0b0";
    return y === top ? "#5a3a86" : "#40286b";
  });
}

const PICKUPS = {
  shield: { rows: ["bbbbbbbbb", "blllblllb", "bllwwwllb", "bllwwwllb", "bllwwwllb", "blllwlllb", ".blllllb.", "..blllb..", "...bbb..."], colors: { b: "#2f8ae0", l: "#8fd0ff", w: "#ffffff" } },
  rapid: { rows: ["....bbbb", "...bbbb.", "..bbbb..", ".bbbbbbb", "bbbbbbb.", "...bbb..", "..bbb...", ".bbb....", ".bb....."], colors: { b: "#ffd24d" } },
  slow: { rows: ["lllllllll", ".b.....b.", ".bwwwwwb.", "..bwwwb..", "...bwb...", "..b.w.b..", ".b.www.b.", ".bwwwwwb.", "lllllllll"], colors: { b: "#7ee0b0", l: "#d29b4a", w: "#fff2b8" } },
} as const;
export function buildPickups(): Record<keyof typeof PICKUPS, VoxelModel> {
  const make = (k: keyof typeof PICKUPS) => inflate([...PICKUPS[k].rows], { ...PICKUPS[k].colors }, 0.26, 2);
  return { shield: make("shield"), rapid: make("rapid"), slow: make("slow") };
}

export function buildAsteroid(): VoxelModel {
  return buildVoxels(9, 8, 9, 0.42, (x, y, z) => {
    const r = Math.hypot(x - 4, (y - 3.5) * 1.1, z - 4) + Math.sin(x * 2.1 + y) * 0.45 + Math.cos(z * 1.7 - y) * 0.4;
    return r < 4 ? ((x * 5 + y * 3 + z * 7) % 6 === 0 ? "#6f6a92" : "#8d88b3") : null;
  });
}

// ------------------------------------------------------------------------------------------ povrch planety
export const TERRAIN = { cols: 60, rows: 44, cell: 1.3 };

/** Dlaždice krajiny, která na sebe v ose z navazuje. Uprostřed vede kaňon, po stranách rostou hory a krystaly. */
export function buildTerrain(): THREE.BufferGeometry {
  const { cols, rows, cell } = TERRAIN;
  const wrap = (z: number) => ((z % rows) + rows) % rows;
  const noise = (x: number, z: number) => {
    const a = (wrap(z) / rows) * Math.PI * 2;
    return Math.sin(x * 0.42 + Math.sin(a) * 2.2) + Math.cos(a * 3 + x * 0.27) + 0.7 * Math.sin(a * 5 - x * 0.71) + 0.5 * Math.cos(x * 1.3 + a * 7);
  };
  const hash = (x: number, z: number) => {
    const s = Math.sin(x * 127.1 + wrap(z) * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const height = (x: number, z: number) => {
    const side = Math.max(0, Math.abs(x - cols / 2) - 9) / 11;
    const n = noise(x, z);
    return Math.max(0, Math.round((n + 1.6) * (0.55 + side * 1.35) + side * side * 2));
  };
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  const quad = (pts: number[], c: THREE.Color, l0: number, l1: number) => {
    const b = pos.length / 3;
    pos.push(...pts);
    for (const l of [l0, l0, l1, l1]) col.push(c.r * l, c.g * l, c.b * l);
    index.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const low = new THREE.Color("#5b5b86"), high = new THREE.Color("#b9b4e6"), river = new THREE.Color("#8fe6ff"), crystal = new THREE.Color("#ffffff");
  const c = new THREE.Color();
  const step = 0.62;
  for (let z = 0; z < rows; z++)
    for (let x = 0; x < cols; x++) {
      const gem = height(x, z) > 2 && hash(x, z) > 0.985;
      const hh = height(x, z) + (gem ? 2 : 0);
      const x0 = (x - cols / 2) * cell, x1 = x0 + cell, z0 = z * cell, z1 = z0 + cell, y = hh * step;
      if (gem) c.copy(crystal);
      else if (hh === 0) c.copy(river).multiplyScalar(0.5 + hash(x, z) * 0.25);
      else c.copy(low).lerp(high, Math.min(1, hh / 9)).multiplyScalar(0.62 + hash(x, z) * 0.24);
      quad([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], c, 1, 1);
      const drop = (nx: number, nz: number) => (nx < 0 || nx >= cols ? hh : height(nx, nz)) * step;
      const f = drop(x, z + 1), l = drop(x - 1, z), r = drop(x + 1, z);
      if (f < y) quad([x0, f, z1, x1, f, z1, x1, y, z1, x0, y, z1], c, 0.32, 0.62);
      if (l < y && x > cols / 2) quad([x0, l, z0, x0, l, z1, x0, y, z1, x0, y, z0], c, 0.26, 0.5);
      if (r < y && x < cols / 2) quad([x1, r, z1, x1, r, z0, x1, y, z0, x1, y, z1], c, 0.22, 0.42);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geometry.setIndex(index);
  return geometry;
}
