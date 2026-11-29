// Pixelart scéna kreslená procedurálně do malého plátna (192×108 bodů), které se roztáhne bez vyhlazování.
// Zvířata mají vlastní cykly chůze, pasení a vrtění ocasem; rostliny se vlní ve větru.

export const SCENE_W = 192;
export const SCENE_H = 108;

export interface SceneInput {
  day: number;
  /** Roční doba 0 zima, 1 jaro, 2 léto, 3 podzim. */
  season: 0 | 1 | 2 | 3;
  plants: number;
  invasive: number;
  herbivores: number;
  predators: number;
  capacity: number;
  soilWater: number;
  temp: number;
  droughtActive: boolean;
  sick: boolean;
  rainy: boolean;
  /** Dnů od posledního požáru, nebo null. */
  fireAge: number | null;
}

type Ctx = CanvasRenderingContext2D;

const SKY: [string, string][] = [
  ["#9fb8d8", "#d9e4ef"],
  ["#6fb7ee", "#cfeaf8"],
  ["#4aa3ef", "#bfe3fb"],
  ["#d7a97b", "#f3d9b5"],
];
const GRASS = ["#7d8f6f", "#6cbb58", "#4fa64a", "#b09a3e"];
const GRASS_DARK = ["#667a5b", "#4f9a44", "#3b8a3b", "#8c7a2e"];
const LEAF = ["#00000000", "#7ccf5c", "#3f9a45", "#d9892b"];

function hash(i: number, salt: number): number {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(salt + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rect(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.floor(x), Math.floor(y), w, h);
}

function bitmap(c: Ctx, rows: string[], x: number, y: number, pal: Record<string, string>, flip: boolean) {
  const w = rows[0].length;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let k = 0; k < w; k++) {
      const ch = row[k];
      const col = pal[ch];
      if (!col) continue;
      rect(c, x + (flip ? w - 1 - k : k), y + r, 1, 1, col);
    }
  }
}

// ---- sprity (otočené doprava; vlevo se překlápějí) ----
const RABBIT_BODY = [".bbbb.", "wbbbbb", ".bBBBb"];
const RABBIT_HEAD = [".b.b", ".b.b", "bbbb", "bkbn", "bbb."];
const FOX_TAIL_UP = ["..ww", ".ooo", "ooo."];
const FOX_TAIL_DOWN = ["ooo.", "ooo.", "ww.."];
const FOX_BODY = ["..oooooo", "oooooooo", "oooooooo", ".oBBBBo."];
const FOX_HEAD = ["o.o..", "ooooo", "okooo", "oowwn"];

function rabbitPalette(sick: boolean): Record<string, string> {
  return {
    b: sick ? "#8d9a70" : "#b08a5e",
    B: sick ? "#b9c49a" : "#d9c19a",
    w: "#f4efe2",
    k: "#16132b",
    n: "#e58ea0",
    d: "#5b4128",
  };
}
const FOX_PAL: Record<string, string> = { o: "#e0702f", B: "#f3e6cf", w: "#fbf4e4", k: "#16132b", n: "#16132b", d: "#3a2416" };

function drawRabbit(c: Ctx, x: number, y: number, t: number, i: number, moving: boolean, flip: boolean, sick: boolean) {
  const pal = rabbitPalette(sick);
  const hopFrame = moving ? Math.floor(t * 6 + i) % 4 : 0;
  const hop = moving ? [0, -2, -3, -1][hopFrame] : 0;
  const nod = !moving ? (Math.floor(t * 1.5 + i * 0.7) % 3 === 0 ? 0 : 2) : 0; // pase se: hlava dole
  const by = y + hop;
  const w = 10;
  const gx = (dx: number, dw: number) => (flip ? x + w - dx - dw : x + dx);
  // tělo
  const bodyX = flip ? x + w - 6 : x;
  bitmap(c, RABBIT_BODY, bodyX, by + 2, pal, flip);
  // hlava
  const headX = flip ? x : x + 6;
  bitmap(c, RABBIT_HEAD, headX, by + (nod ? 2 : 0), pal, flip);
  // nohy
  const legY = by + 5;
  const stride = moving ? [0, 1, 2, 1][hopFrame] : 0;
  rect(c, gx(1 - (stride > 1 ? 1 : 0), 1), legY, 1, 2 + (hop < -1 ? -1 : 0), pal.d);
  rect(c, gx(2 + stride, 1), legY, 1, 2 + (hop < -1 ? -1 : 0), pal.d);
  rect(c, gx(5 - stride, 1), legY, 1, 2 + (hop < -1 ? -1 : 0), pal.d);
  rect(c, gx(6, 1), legY, 1, 2 + (hop < -1 ? -1 : 0), pal.d);
}

function drawFox(c: Ctx, x: number, y: number, t: number, i: number, moving: boolean, flip: boolean) {
  const w = 17;
  const f = moving ? Math.floor(t * 8 + i) % 4 : 0;
  const bob = moving && f % 2 === 1 ? -1 : 0;
  const by = y + bob;
  const px = (dx: number, dw: number) => (flip ? x + w - dx - dw : x + dx);
  const tailUp = Math.floor(t * 2 + i) % 2 === 0;
  bitmap(c, tailUp ? FOX_TAIL_UP : FOX_TAIL_DOWN, flip ? x + w - 4 : x, by + 1, FOX_PAL, flip);
  bitmap(c, FOX_BODY, flip ? x + w - 12 : x + 4, by + 3, FOX_PAL, flip);
  bitmap(c, FOX_HEAD, flip ? x : x + 12, by + 2, FOX_PAL, flip);
  // čtyři nohy se střídají
  const legCols = [5, 7, 11, 13];
  for (let k = 0; k < 4; k++) {
    const phase = (f + (k % 2 === 0 ? 0 : 2)) % 4;
    const lift = moving ? (phase === 1 ? 1 : 0) : 0;
    const shift = moving ? [0, 1, 0, -1][phase] : 0;
    rect(c, px(legCols[k] + shift, 1), by + 7, 1, 2 - lift, FOX_PAL.d);
  }
}

function drawTuft(c: Ctx, x: number, y: number, t: number, season: number, i: number) {
  const sway = Math.round(Math.sin(t * 2.2 + x * 0.35) * 0.9);
  const dark = GRASS_DARK[season];
  const light = GRASS[season];
  const hh = 3 + Math.floor(hash(i, 5) * 3);
  rect(c, x, y - hh + 1, 1, hh, dark);
  rect(c, x + 2, y - hh + 2, 1, hh - 1, dark);
  rect(c, x + 1, y - hh, 1, hh + 1, light);
  rect(c, x + sway + 1, y - hh - 1, 1, 1, light);
  rect(c, x + sway * 1, y - hh, 1, 1, light);
  if ((season === 1 || season === 2) && hash(i, 9) > 0.62) {
    rect(c, x + 1 + sway, y - hh - 2, 1, 1, hash(i, 11) > 0.5 ? "#ffe066" : "#f58fb4");
  }
}

function drawThistle(c: Ctx, x: number, y: number, t: number, i: number) {
  const sway = Math.round(Math.sin(t * 2 + i) * 0.7);
  rect(c, x, y - 5, 1, 5, "#4b5a8a");
  rect(c, x - 1, y - 3, 1, 1, "#4b5a8a");
  rect(c, x + 1, y - 4, 1, 1, "#4b5a8a");
  rect(c, x + sway - 1, y - 8, 3, 2, "#9a4fd1");
  rect(c, x + sway, y - 9, 1, 1, "#c78bf0");
}

function drawTree(c: Ctx, x: number, y: number, season: number, density: number, t: number, i: number) {
  rect(c, x, y - 12, 3, 12, "#6b4a2f");
  rect(c, x + 3, y - 6, 1, 1, "#6b4a2f");
  rect(c, x - 1, y - 8, 1, 1, "#6b4a2f");
  const leaf = LEAF[season];
  if (season === 0) {
    // holé větve a sníh
    rect(c, x - 3, y - 14, 1, 3, "#6b4a2f");
    rect(c, x + 5, y - 15, 1, 4, "#6b4a2f");
    rect(c, x - 2, y - 14, 8, 1, "#f1f6fa");
    return;
  }
  const n = Math.floor(9 + density * 18);
  for (let k = 0; k < n; k++) {
    const a = hash(k + i * 40, 3) * Math.PI * 2;
    const r = 2 + hash(k + i * 40, 4) * 6;
    const lx = x + 1 + Math.cos(a) * r * 1.2 + Math.round(Math.sin(t * 1.6 + k) * 0.5);
    const ly = y - 17 + Math.sin(a) * r * 0.8;
    rect(c, lx, ly, 2, 2, leaf);
  }
  rect(c, x - 2, y - 14, 6, 2, season === 3 ? "#e8a04a" : "#2f7d3a");
}

function drawBird(c: Ctx, x: number, y: number, t: number, i: number) {
  const up = Math.floor(t * 6 + i) % 2 === 0;
  const col = "#2a2748";
  rect(c, x, y, 1, 1, col);
  if (up) {
    rect(c, x - 1, y - 1, 1, 1, col);
    rect(c, x + 1, y - 1, 1, 1, col);
    rect(c, x - 2, y - 2, 1, 1, col);
    rect(c, x + 2, y - 2, 1, 1, col);
  } else {
    rect(c, x - 1, y, 1, 1, col);
    rect(c, x + 1, y, 1, 1, col);
    rect(c, x - 2, y + 1, 1, 1, col);
    rect(c, x + 2, y + 1, 1, 1, col);
  }
}

const GROUND_TOP = 60;

export function drawScene(c: Ctx, s: SceneInput, t: number): void {
  c.imageSmoothingEnabled = false;
  const season = s.season;

  // obloha po pruzích
  const [top, bottom] = SKY[season];
  const bands = 7;
  for (let b = 0; b < bands; b++) {
    c.fillStyle = mix(top, bottom, b / (bands - 1));
    c.fillRect(0, Math.floor((b * GROUND_TOP) / bands), SCENE_W, Math.ceil(GROUND_TOP / bands) + 1);
  }
  // slunce
  const sunX = 24 + ((s.day % 360) / 360) * 20;
  rect(c, sunX, 10, 7, 7, season === 0 ? "#fff3c9" : "#ffd24d");
  rect(c, sunX + 1, 9, 5, 9, season === 0 ? "#fff3c9" : "#ffd24d");
  rect(c, sunX - 1, 11, 9, 5, season === 0 ? "#fff3c9" : "#ffd24d");
  // mraky plují
  const cloudy = s.rainy || s.season === 0 ? 5 : 3;
  for (let k = 0; k < cloudy; k++) {
    const cx = ((hash(k, 21) * (SCENE_W + 40) + t * (2 + k)) % (SCENE_W + 40)) - 20;
    const cy = 6 + hash(k, 22) * 22;
    const cc = s.rainy ? "#aab3c7" : "#ffffff";
    rect(c, cx, cy, 16, 3, cc);
    rect(c, cx + 3, cy - 2, 9, 2, cc);
    rect(c, cx + 2, cy + 3, 11, 1, cc);
  }
  // kopce v dálce
  for (let x = 0; x < SCENE_W; x++) {
    const hgt = 6 + Math.sin(x * 0.045) * 3 + Math.sin(x * 0.11 + 1) * 2;
    rect(c, x, GROUND_TOP - hgt, 1, hgt + 1, season === 0 ? "#b7c4cc" : season === 3 ? "#9c9a6a" : "#6a9a7a");
  }
  // země
  rect(c, 0, GROUND_TOP, SCENE_W, SCENE_H - GROUND_TOP, GRASS[season]);
  for (let y = GROUND_TOP; y < SCENE_H; y += 6) {
    for (let x = ((y / 6) % 2) * 4; x < SCENE_W; x += 9) rect(c, x, y + 2, 3, 1, GRASS_DARK[season]);
  }
  if (season === 0) {
    for (let k = 0; k < 40; k++) rect(c, hash(k, 31) * SCENE_W, GROUND_TOP + hash(k, 32) * 45, 4, 1, "#f1f6fa");
  }

  // spáleniště
  if (s.fireAge !== null && s.fireAge < 140) {
    const n = Math.floor(14 * (1 - s.fireAge / 140)) + 2;
    for (let k = 0; k < n; k++) {
      const bx = hash(k, 41) * (SCENE_W - 20);
      const by = GROUND_TOP + 4 + hash(k, 42) * 38;
      rect(c, bx, by, 14, 5, "#2d2420");
      rect(c, bx + 2, by - 1, 10, 7, "#2d2420");
    }
  }

  // rybník
  const rx = 7 + s.soilWater * 0.2;
  const ry = Math.max(2, rx * 0.32);
  const px = 150;
  const py = 90;
  const mud = s.droughtActive || s.soilWater < 20;
  if (mud) {
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      const hw = (rx + 4) * Math.sqrt(Math.max(0, 1 - (dy / (ry + 3)) ** 2));
      rect(c, px - hw, py + dy, hw * 2, 1, "#8a6a45");
    }
    for (let k = 0; k < 8; k++) rect(c, px - rx + hash(k, 51) * rx * 2, py + hash(k, 52) * 4 - 2, 3, 1, "#5a4228");
  }
  for (let dy = -ry; dy <= ry; dy++) {
    const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2));
    rect(c, px - hw, py + dy, hw * 2, 1, "#3d8fd9");
    const off = Math.floor(t * 3);
    for (let dx = -hw + ((dy * 3 + off) % 7); dx < hw - 1; dx += 7) rect(c, px + dx, py + dy, 2, 1, "#9ad3ff");
  }

  // stromy za loukou
  const share = Math.min(1, (s.plants + s.invasive) / Math.max(1, s.capacity));
  const treeX = [14, 52, 98, 128, 176];
  treeX.forEach((x, i) => drawTree(c, x, GROUND_TOP + 6 + (i % 2) * 3, season, share, t, i));

  // věci na zemi se řadí podle hloubky (y)
  type Item = { y: number; draw: () => void };
  const items: Item[] = [];
  const nTuft = Math.round(46 * Math.min(1, s.plants / Math.max(1, s.capacity)));
  for (let i = 0; i < nTuft; i++) {
    const x = 3 + hash(i, 1) * (SCENE_W - 8);
    const y = GROUND_TOP + 8 + hash(i, 2) * 38;
    if (Math.abs(x - px) < rx + 3 && Math.abs(y - py) < ry + 3) continue;
    items.push({ y, draw: () => drawTuft(c, Math.floor(x), Math.floor(y), t, season, i) });
  }
  const nInv = Math.round(18 * Math.min(1, s.invasive / Math.max(1, s.capacity * 0.6)));
  for (let i = 0; i < nInv; i++) {
    const x = 4 + hash(i, 61) * (SCENE_W - 10);
    const y = GROUND_TOP + 10 + hash(i, 62) * 36;
    items.push({ y, draw: () => drawThistle(c, Math.floor(x), Math.floor(y), t, i) });
  }
  const nHerb = s.herbivores > 0 ? Math.max(1, Math.min(14, Math.ceil(s.herbivores / 3))) : 0;
  for (let i = 0; i < nHerb; i++) {
    const ax = 14 + hash(i, 71) * (SCENE_W - 40);
    const ay = GROUND_TOP + 12 + hash(i, 72) * 28;
    const amp = 6 + hash(i, 73) * 14;
    const sp = 0.25 + hash(i, 74) * 0.3;
    const ph = hash(i, 75) * 6.28;
    const moving = Math.sin(t * 0.35 + ph * 2) > -0.2;
    const x = ax + Math.sin(t * sp + ph) * amp;
    const flip = Math.cos(t * sp + ph) < 0;
    items.push({ y: ay + 7, draw: () => drawRabbit(c, Math.floor(x), Math.floor(ay), t, i, moving, flip, s.sick) });
  }
  const nPred = s.predators > 0 ? Math.max(1, Math.min(7, Math.ceil(s.predators / 1.2))) : 0;
  for (let i = 0; i < nPred; i++) {
    const ax = 30 + hash(i, 81) * (SCENE_W - 70);
    const ay = GROUND_TOP + 16 + hash(i, 82) * 26;
    const amp = 14 + hash(i, 83) * 26;
    const sp = 0.4 + hash(i, 84) * 0.3;
    const ph = hash(i, 85) * 6.28;
    const moving = Math.sin(t * 0.22 + ph * 3) > -0.5;
    const x = ax + Math.sin(t * sp + ph) * amp;
    const flip = Math.cos(t * sp + ph) < 0;
    items.push({ y: ay + 9, draw: () => drawFox(c, Math.floor(x), Math.floor(ay), t, i, moving, flip) });
  }
  items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());

  // ptáci
  if (season !== 0) {
    const nBird = Math.round(share * 4);
    for (let i = 0; i < nBird; i++) {
      const x = ((hash(i, 91) * SCENE_W + t * (6 + i * 2)) % (SCENE_W + 20)) - 10;
      const y = 22 + hash(i, 92) * 14 + Math.sin(t * 2 + i) * 2;
      drawBird(c, Math.floor(x), Math.floor(y), t, i);
    }
  }

  // požár: plameny jen první dny po vzplanutí
  if (s.fireAge !== null && s.fireAge < 12) {
    const n = 26 - s.fireAge * 2;
    for (let k = 0; k < n; k++) {
      const fx = hash(k, 101) * SCENE_W;
      const fy = GROUND_TOP + 6 + hash(k, 102) * 40;
      const h = 3 + Math.floor((Math.sin(t * 9 + k) + 1) * 2);
      rect(c, fx, fy - h, 2, h, "#ff7a1a");
      rect(c, fx, fy - h, 1, Math.max(1, h - 2), "#ffd24d");
    }
    c.fillStyle = "rgba(255,90,30,0.12)";
    c.fillRect(0, 0, SCENE_W, SCENE_H);
  }
  // déšť a sníh
  if (s.rainy) {
    for (let k = 0; k < 46; k++) {
      const rxp = hash(k, 111) * SCENE_W;
      const ryp = (hash(k, 112) * SCENE_H + t * 70) % SCENE_H;
      rect(c, rxp, ryp, 1, 3, "#cfe8ff");
    }
  } else if (season === 0 && s.temp < 1) {
    for (let k = 0; k < 40; k++) {
      const sx = (hash(k, 121) * SCENE_W + Math.sin(t + k) * 3 + SCENE_W) % SCENE_W;
      const sy = (hash(k, 122) * SCENE_H + t * 16) % SCENE_H;
      rect(c, sx, sy, 1, 1, "#ffffff");
    }
  }
  if (s.droughtActive) {
    c.fillStyle = "rgba(255,170,40,0.10)";
    c.fillRect(0, 0, SCENE_W, SCENE_H);
  }
}

function mix(a: string, b: string, k: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(((pa >> shift) & 255) * (1 - k) + ((pb >> shift) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
