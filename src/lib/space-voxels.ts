import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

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

const INK = "#241a4d";
/** Tmavý obrys siluety jako v pixelové grafice, aby postavy vynikly na světlé obloze. */
function outlined(w: number, h: number, d: number, unit: number, paint: Paint): VoxelModel {
  const mid = Math.floor((d - 1) / 2);
  const mask = new Uint8Array((w + 2) * (h + 2));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let z = 0; z < d; z++)
        if (paint(x, y, z)) {
          mask[x + 1 + (y + 1) * (w + 2)] = 1;
          break;
        }
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w + 2 && y < h + 2 && mask[x + y * (w + 2)];
  return buildVoxels(w + 2, h + 2, d, unit, (x, y, z) => {
    if (on(x, y)) return paint(x - 1, y - 1, z);
    return z === mid && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) ? INK : null;
  });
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
  return outlined(w, h, d, unit, (x, y, z) => {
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
  return outlined(18, 11, 18, 0.29, (x, y, z) => {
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

// ------------------------------------------------------------------------------------------------ hrdina
const HERO = 0.155;
export type HeroParts = { head: VoxelModel; body: VoxelModel; arm: VoxelModel; gunArm: VoxelModel; leg: VoxelModel; wing: VoxelModel };

/** Malý kosmonaut po částech, aby mohl běhat, skákat a mávat. */
export function buildHero(): HeroParts {
  const head = outlined(12, 11, 10, HERO, (x, y, z) => {
    const dx = x - 5.5, dy = y - 5, dz = z - 4.5;
    if (Math.hypot(dx / 6.1, dy / 5.7, dz / 5.2) > 1) return null;
    // Obličej v otevřené přilbě: oči, tvářičky, úsměv a modrá ofina.
    if (z >= 7 && Math.abs(dx) < 4.6 && y >= 2 && y <= 8) {
      const ax = Math.abs(dx);
      if (y === 8 || ax > 4) return "#28d7d0";
      if (y === 7) return "#3a4bd8";
      if ((y === 5 || y === 6) && ax > 1 && ax < 3) return y === 6 && dx > 0 === dx > 2 ? "#ffffff" : "#241a4d";
      if (y === 4 && ax > 3) return "#ff8fa8";
      if (y === 3 && ax < 1.6) return "#c23a5a";
      return "#ffd9b5";
    }
    return y === 5 || (Math.abs(dx) < 1 && y > 8) ? "#ff3f8e" : "#ffffff";
  });
  const body = outlined(9, 7, 9, HERO, (x, y, z) => {
    const ax = Math.abs(x - 4);
    if (z < 3) return ax >= 1 && ax <= 3 && y >= 1 ? (y === 6 ? "#ffd23f" : "#28d7d0") : null;
    if (z > 7 || (ax === 4 && (y === 0 || y === 6))) return null;
    if (y === 1) return "#28d7d0";
    if (z === 7 && ax <= 1 && y >= 3 && y <= 4) return ax ? "#ffd23f" : "#ff3f8e";
    return ax >= 3 ? "#ff3f8e" : "#ffffff";
  });
  const limb = (glove: string) => outlined(3, 6, 4, HERO, (_x, y) => (y < 2 ? glove : y === 4 ? "#ff3f8e" : "#ffffff"));
  // Zbraň v ruce: míří vzhůru, jakmile se paže zvedne.
  const gunArm = outlined(5, 10, 6, HERO, (x, y, z) => {
    if (y >= 4) return x >= 1 && x <= 3 && z >= 1 && z <= 4 ? (y === 8 ? "#ff3f8e" : "#ffffff") : null;
    if (y < 1) return x === 2 && z >= 2 && z <= 3 ? "#ffffff" : null;
    return x === 0 || x === 4 ? (y === 2 ? "#ffd23f" : null) : y === 1 ? "#28d7d0" : "#ffd23f";
  });
  const wing = outlined(9, 9, 2, HERO, (x, y) => (y >= 8 - x * 0.45 - (x < 7 ? 5 : 3) && y <= 5 + x * 0.42 && !(x > 4 && y < 3 && x % 2) ? (y > 3 + x * 0.35 ? "#fff6c9" : x % 2 ? "#ffd23f" : "#ffb02e") : null));
  return { head, body, arm: limb("#28d7d0"), gunArm, leg: limb("#ff3f8e"), wing };
}

/** Mateřská loď pro poslední otázku kola. */
export function buildMothership(): VoxelModel {
  const cx = 22.5, cz = 12.5;
  return buildVoxels(46, 13, 26, 0.62, (x, y, z) => {
    const dx = (x - cx) / 23, dz = (z - cz) / 13;
    const r = Math.hypot(dx, dz);
    const top = 5 + Math.round((1 - r) * 6);
    if (r > 1 || y > top || y < 3 - Math.round((1 - r) * 4)) return null;
    if (y > 9) return r < 0.2 ? "#ffd23f" : "#ff5fae";
    if (r > 0.9) return Math.floor(Math.atan2(dz, dx) * 9) % 2 ? "#fff07a" : "#ff3f8e";
    if ((x + 2) % 7 === 0 || z % 6 === 0) return "#8a3fe0";
    if (y === top && (x * 7 + z * 13) % 17 === 0) return "#7dfff0";
    return y === top ? "#c25bff" : "#a044f0";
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

// ------------------------------------------------------------------------------------------ svět plošinovky
/** Blok s otazníkem, prázdný blok a mince. */
export function buildBlock(full: boolean): VoxelModel {
  const mark = ["..####..", ".##..##.", ".....##.", "....##..", "...##...", "...##...", "........", "...##..."];
  return buildVoxels(12, 12, 12, 0.13, (x, y, z) => {
    const ex = x === 0 || x === 11, ey = y === 0 || y === 11, ez = z === 0 || z === 11;
    if ((ex && ey) || (ex && ez) || (ey && ez)) return full ? "#e0822a" : "#8b7bb0";
    if (!full) return (x + y) % 5 ? "#b5a6d6" : "#a294c6";
    if (z === 11 && mark[9 - y]?.[x - 2] === "#") return "#ffffff";
    return x + y > 15 ? "#ffe985" : "#ffc21f";
  });
}

export function buildCoin(): VoxelModel {
  return buildVoxels(9, 9, 3, 0.13, (x, y, z) => {
    const r = Math.hypot(x - 4, y - 4);
    if (r > 4.4) return null;
    if (r > 3.3) return "#ff9f1c";
    return z !== 1 && x === 4 && Math.abs(y - 4) < 2.5 ? "#fffbe0" : "#ffdc3d";
  });
}

/** Létající ostrůvek: tráva nahoře, kostkovaná hlína a visící kořínky dole. */
export function buildIsland(width: number): VoxelModel {
  const unit = 0.25, w = Math.round(width / unit), d = 12;
  return buildVoxels(w, 9, d, unit, (x, y, z) => {
    const edge = Math.min(x, w - 1 - x);
    const drip = 7 - ((x * 7 + 3) % 5 === 0 ? 2 : (x * 3) % 4 === 0 ? 1 : 0);
    if (y >= 7 || (z === d - 1 && y >= drip && edge > 0)) return (x + z) % 7 === 0 ? "#a6ff6b" : "#5fe04a";
    const reach = Math.min(edge + 1, 3) + ((x * 5) % 2);
    if (y < 7 - reach || edge < 1 || z === 0) return null;
    return (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? "#e89a55" : "#c9743a";
  });
}

export function buildCloud(seed: number): VoxelModel {
  const puffs = [[5, 3, 4], [10, 5, 5.4], [16, 4, 4.6], [20, 2.6, 3.2]];
  return buildVoxels(25, 11, 9, 0.34, (x, y, z) => {
    if (y < 1) return null;
    const inside = puffs.some(([px, py, pr], i) => Math.hypot(x - px - ((seed + i) % 2), y - py, (z - 4) * 1.1) < pr);
    if (!inside) return null;
    // Obláčky se usmívají.
    if (z >= 7 && y >= 4 && y <= 6 && (x === 9 || x === 13)) return "#4a63b8";
    if (z >= 7 && y === 3 && x >= 10 && x <= 12) return "#ff8fa8";
    return y < 3 ? "#d3ecff" : "#ffffff";
  });
}

export function buildSun(): VoxelModel {
  return buildVoxels(17, 17, 3, 0.42, (x, y, z) => {
    const dx = x - 8, dy = y - 8, ax = Math.abs(dx);
    if (Math.hypot(dx, dy) > 8.2) return null;
    if (z === 2 && (ax === 3) && dy >= 1 && dy <= 3) return "#7a3b12";
    if (z === 2 && ((dy === -3 && ax <= 2) || (dy === -2 && ax === 3))) return "#d9542b";
    if (z === 2 && ax >= 5 && ax <= 6 && dy === -1) return "#ff9a6b";
    return Math.hypot(dx, dy) > 6.8 ? "#ffc21f" : "#ffe85c";
  });
}

export const WORLD = { length: 64, cell: 0.8 };

function strip(add: (quad: (pts: number[], c: THREE.Color, l0: number, l1: number) => void) => void): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  add((pts, c, l0, l1) => {
    const b = pos.length / 3;
    pos.push(...pts);
    for (const l of [l0, l0, l1, l1]) col.push(c.r * l, c.g * l, c.b * l);
    index.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  return g;
}

/** Tráva a šachovnicová hlína (bílé odstíny; barvu dodá krajina). Dlaždice na sebe vodorovně navazují. */
export function buildGround(): { grass: THREE.BufferGeometry; dirt: THREE.BufferGeometry } {
  const { length, cell } = WORLD, n = Math.round(length / cell), front = 5, white = new THREE.Color("#ffffff");
  const grass = strip((quad) => {
    for (let i = 0; i < n; i++) {
      const x0 = i * cell - length / 2, x1 = x0 + cell;
      for (let k = 0; k < 24; k++) {
        const z1 = front - k * cell, l = (Math.floor(i / 2) + Math.floor(k / 2)) % 2 ? 1 : 0.9;
        quad([x0, 0, z1, x1, 0, z1, x1, 0, z1 - cell, x0, 0, z1 - cell], white, l, l);
      }
      const drip = 0.5 + [0.3, 0.8, 0.5, 1, 0.4][i % 5] * 0.7;
      quad([x0, -drip, front + 0.02, x1, -drip, front + 0.02, x1, 0, front + 0.02, x0, 0, front + 0.02], white, 0.72, 0.86);
    }
  });
  const dirt = strip((quad) => {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 14; k++) {
        const x0 = i * cell - length / 2, y1 = -k * cell, l = (Math.floor(i / 2) + Math.floor(k / 2)) % 2 ? 1 : 0.76;
        quad([x0, y1 - cell, front, x0 + cell, y1 - cell, front, x0 + cell, y1, front, x0, y1, front], white, l, l);
      }
  });
  return { grass, dirt };
}

/** Pás oblých pixelových kopců s pruhy; `seed` mění tvar. */
export function buildHills(height: number, seed: number): THREE.BufferGeometry {
  const { length, cell } = WORLD, n = Math.round(length / cell), white = new THREE.Color("#ffffff");
  return strip((quad) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const h = Math.max(2, Math.round((height * (0.55 + 0.27 * Math.sin(a * 3 + seed) + 0.22 * Math.sin(a * 5 + seed * 2.3))) / cell));
      const x0 = i * cell - length / 2, x1 = x0 + cell;
      for (let y = 0; y < h; y++) {
        const deep = h - y;
        const l = deep <= 1 ? 1.12 : (deep + (i >> 2)) % 6 < 2 ? 0.9 : 0.98;
        quad([x0, y * cell, 0, x1, y * cell, 0, x1, (y + 1) * cell, 0, x0, (y + 1) * cell, 0], white, l, l);
      }
    }
  });
}

/** Stromky, houby, kytky a keře jako jedna síť na dlaždici světa. */
export function buildDecor(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const put = (m: VoxelModel, h: number, x: number, z: number) => parts.push(m.geometry.translate(x, (h * m.unit) / 2, z));
  const tree = (leaf: string, light: string) => buildVoxels(13, 19, 13, 0.32, (x, y, z) => {
    const dx = x - 6, dz = z - 6;
    if (y < 8) return Math.abs(dx) < 2 && Math.abs(dz) < 2 ? (y % 3 ? "#b8703c" : "#d58c50") : null;
    const r = Math.hypot(dx, (y - 12.5) * 1.02, dz);
    return r > 6.2 ? null : (x * 5 + y * 3 + z * 7) % 13 === 0 ? "#ff5f7e" : dx + y - 12 > 3 ? light : leaf;
  });
  const shroom = (cap: string) => buildVoxels(9, 8, 9, 0.24, (x, y, z) => {
    const r = Math.hypot(x - 4, z - 4);
    if (y < 4) return r < 2.2 ? "#fff3dc" : null;
    return r < [4.6, 4.4, 3.6, 2.4][y - 4] ? ((x * 3 + z * 5 + y) % 7 === 0 ? "#ffffff" : cap) : null;
  });
  const flower = (petal: string) => buildVoxels(5, 7, 3, 0.2, (x, y, z) => {
    if (y < 4) return x === 2 && z === 1 ? "#2fb84a" : y === 1 && z === 1 && (x === 1 || x === 3) ? "#4fdc5f" : null;
    const c = Math.abs(x - 2) + Math.abs(y - 5);
    return c > 2 || (c === 2 && Math.abs(x - 2) !== 1) ? null : c === 0 ? "#fff07a" : z === 1 || c === 1 ? petal : null;
  });
  const leaves = [["#28c76a", "#7dff8a"], ["#ff7ac0", "#ffc2e4"], ["#20c9b0", "#8dffe6"], ["#a66bff", "#d9b8ff"]];
  for (let i = 0; i < 8; i++) put(tree(...(leaves[i % 4] as [string, string])), 19, -29 + i * 8 + (i % 3), -7 - (i % 3) * 1.8);
  for (let i = 0; i < 6; i++) put(shroom(["#ff4f6d", "#28d7d0", "#c25bff"][i % 3]), 8, -26 + i * 10.4, i % 2 ? -4.4 : -5.2);
  for (let i = 0; i < 22; i++) put(flower(["#ff5fae", "#ffffff", "#ffd23f", "#ff8f52", "#6fd3ff"][i % 5]), 7, -31 + i * 2.9, i % 3 === 0 ? 3.9 : -2.8 - (i % 2));
  const merged = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  return merged;
}
