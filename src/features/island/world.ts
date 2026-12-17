import { canvasFontFamily } from "@/lib/canvas-font";
import type { IslandState, LocationId } from "./types";

export const TILE = 20;
export const WORLD_COLS = 48;
export const WORLD_ROWS = 30;
export const WORLD_WIDTH = WORLD_COLS * TILE;
export const WORLD_HEIGHT = WORLD_ROWS * TILE;

export interface WorldLocation {
  id: LocationId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  color: string;
}

/** Coordinates name the walkable entrance, not the building's roof. */
export const LOCATIONS: WorldLocation[] = [
  { id: "camp", title: "Tábor", subtitle: "Příběh a tvoje výprava", x: 23, y: 20, color: "#ffc86b" },
  { id: "archive", title: "Archiv", subtitle: "Poznání rozsvěcí jiskry", x: 12, y: 11, color: "#9bceff" },
  { id: "garden", title: "Zahrada", subtitle: "Zasaď, zalij a sklízej", x: 15, y: 23, color: "#9fdf99" },
  { id: "quarry", title: "Krystalový háj", subtitle: "Dřevo a vzácné krystaly", x: 8, y: 19, color: "#d2afff" },
  { id: "workshop", title: "Dílna", subtitle: "Proměň suroviny ve výbavu", x: 32, y: 21, color: "#ffab84" },
  { id: "guardian", title: "Strážce", subtitle: "Síla, rozvaha a odvaha", x: 36, y: 13, color: "#b3cfa3" },
  { id: "observatory", title: "Hvězdárna", subtitle: "Tři důmyslné mechanismy", x: 24, y: 7, color: "#bfb2ff" },
  { id: "beacon", title: "Maják", subtitle: "Vrať světlo na ostrov", x: 41, y: 7, color: "#ffe3a2" },
];

export interface Point { x: number; y: number }
export interface WorldPlayer extends Point { facing: "left" | "right" | "up" | "down"; moving: boolean }
export interface Camera extends Point { scale: number; width: number; height: number }
type Terrain = "sea" | "grass" | "path" | "bridge" | "stream";
interface Tree { x: number; y: number; size: number; variation: number }

const key = (x: number, y: number) => y * WORLD_COLS + x;
const noise = (x: number, y: number, salt = 0) => {
  let value = Math.imul(x + 197, 374761393) ^ Math.imul(y + 83, 668265263) ^ Math.imul(salt + 17, 1274126177);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
};

const roads = new Set<number>();
const segments = [
  [21, 15, 21, 20], [12, 15, 24, 15], [12, 11, 12, 15],
  [15, 20, 26, 20], [15, 20, 15, 23], [8, 19, 12, 19], [12, 15, 12, 19],
  [26, 20, 26, 23], [26, 23, 34, 23], [34, 13, 34, 23], [32, 21, 32, 23],
  [34, 13, 39, 13], [24, 7, 24, 15],
  [39, 10, 39, 13], [39, 10, 41, 10], [41, 7, 41, 10],
];
for (const [x0, y0, x1, y1] of segments) {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) roads.add(key(x, y));
}

function landAt(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= WORLD_COLS || y >= WORLD_ROWS) return false;
  const central = ((x - 24) / 20) ** 2 + ((y - 16) / 11) ** 2;
  const peninsula = ((x - 39.5) / 5.2) ** 2 + ((y - 7) / 6) ** 2;
  const grove = ((x - 8) / 6) ** 2 + ((y - 20) / 6) ** 2;
  return central < 0.96 + noise(x, y) * 0.08 || peninsula < 1 || grove < 1;
}

function streamAt(x: number, y: number): boolean {
  return x === Math.round(29 + Math.sin(y * 0.48) * 1.3) && y >= 5 && y <= 27;
}

export function terrainAt(x: number, y: number): Terrain {
  if (!landAt(x, y)) return "sea";
  if (streamAt(x, y)) return roads.has(key(x, y)) ? "bridge" : "stream";
  return roads.has(key(x, y)) ? "path" : "grass";
}

const blocked = new Set<number>();
for (const location of LOCATIONS) {
  if (location.id === "garden") continue;
  for (let x = location.x - 1; x <= location.x + 1; x++) {
    for (let y = location.y - 3; y < location.y; y++) blocked.add(key(x, y));
  }
}

const trees: Tree[] = [];
for (let y = 4; y < WORLD_ROWS - 3; y++) {
  for (let x = 3; x < WORLD_COLS - 3; x++) {
    if (terrainAt(x, y) !== "grass" || noise(x, y, 4) > 0.25) continue;
    if (LOCATIONS.some((loc) => Math.abs(x - loc.x) < 3.2 && Math.abs(y - loc.y) < 4.2)) continue;
    if ([[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => roads.has(key(x + dx, y + dy)))) continue;
    trees.push({ x: x * TILE + 10, y: y * TILE + 16, size: 0.8 + noise(x, y, 8) * 0.45, variation: noise(x, y, 11) });
    blocked.add(key(x, y));
  }
}

export function isWalkable(x: number, y: number): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= WORLD_COLS || y >= WORLD_ROWS) return false;
  const terrain = terrainAt(x, y);
  return terrain !== "sea" && terrain !== "stream" && !blocked.has(key(x, y));
}

export function canStand(x: number, y: number): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  return [-4, 4].every((dx) => [-3, 3].every((dy) => isWalkable(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))));
}

export const entrancePoint = (loc: WorldLocation): Point => ({ x: loc.x * TILE + TILE / 2, y: loc.y * TILE + TILE / 2 });

export function nearestWalkable(point: Point): Point | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
  const tx = Math.floor(point.x / TILE), ty = Math.floor(point.y / TILE);
  for (let radius = 0; radius <= 5; radius++) {
    let best: Point | null = null, distance = Infinity;
    for (let dx = -radius; dx <= radius; dx++) for (let dy = -radius; dy <= radius; dy++) {
      if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
      if (!isWalkable(tx + dx, ty + dy)) continue;
      const next = { x: (tx + dx) * TILE + 10, y: (ty + dy) * TILE + 10 };
      const d = (next.x - point.x) ** 2 + (next.y - point.y) ** 2;
      if (d < distance) { best = next; distance = d; }
    }
    if (best) return best;
  }
  return null;
}

/** Bounded breadth-first search over the authored tile map. No diagonal corner cutting. */
export function findPath(from: Point, to: Point): Point[] | null {
  const sx = Math.floor(from.x / TILE), sy = Math.floor(from.y / TILE);
  const tx = Math.floor(to.x / TILE), ty = Math.floor(to.y / TILE);
  if (!isWalkable(sx, sy) || !isWalkable(tx, ty)) return null;
  const start = key(sx, sy), goal = key(tx, ty);
  const previous = new Int32Array(WORLD_COLS * WORLD_ROWS).fill(-1);
  const queue = new Int32Array(WORLD_COLS * WORLD_ROWS);
  let head = 0, tail = 0;
  queue[tail++] = start;
  previous[start] = start;
  while (head < tail && previous[goal] === -1) {
    const node = queue[head++], x = node % WORLD_COLS, y = Math.floor(node / WORLD_COLS);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!isWalkable(nx, ny)) continue;
      const next = key(nx, ny);
      if (previous[next] !== -1) continue;
      previous[next] = node;
      queue[tail++] = next;
    }
  }
  if (previous[goal] === -1) return null;
  const path: Point[] = [];
  for (let node = goal; node !== start; node = previous[node]) {
    path.push({ x: (node % WORLD_COLS) * TILE + 10, y: Math.floor(node / WORLD_COLS) * TILE + 10 });
  }
  // Align to the current cell's center first, so routes never cross an obstacle's corner.
  path.push({ x: sx * TILE + 10, y: sy * TILE + 10 });
  return path.reverse();
}

export function nearbyLocation(point: Point): WorldLocation | null {
  let closest: WorldLocation | null = null, best = 30;
  for (const location of LOCATIONS) {
    const target = entrancePoint(location);
    const distance = Math.hypot(point.x - target.x, point.y - target.y);
    if (distance < best) { closest = location; best = distance; }
  }
  return closest;
}

function rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pixelOval(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  rect(ctx, color, x + 5, y, w - 10, h);
  rect(ctx, color, x, y + 3, w, h - 6);
}

function crystal(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, color = "#bba0f5") {
  rect(ctx, "#37365c", x - 8, y - 3, 18, 7);
  rect(ctx, "#625695", x - 5, y - height + 5, 11, height - 3);
  rect(ctx, color, x - 5, y - height + 7, 5, height - 8);
  rect(ctx, "#e8e0ff", x - 1, y - height, 4, height - 4);
  rect(ctx, "#8f79c9", x + 3, y - height + 5, 4, height - 5);
}

function drawTree(ctx: CanvasRenderingContext2D, tree: Tree) {
  ctx.save();
  ctx.translate(Math.round(tree.x), Math.round(tree.y));
  ctx.scale(tree.size, tree.size);
  pixelOval(ctx, "#173e3f", -18, -5, 39, 12);
  rect(ctx, "#2d3431", -5, -31, 10, 32);
  rect(ctx, "#735542", -3, -29, 6, 28);
  rect(ctx, "#9a7450", -2, -25, 2, 20);
  const green = tree.variation > 0.7;
  const colors = green ? ["#173d3a", "#225248", "#326752", "#51816a", "#719575"] : ["#14393c", "#1c4b48", "#285b50", "#3e705c", "#648663"];
  pixelOval(ctx, colors[0], -22, -49, 44, 30);
  pixelOval(ctx, colors[1], -19, -58, 38, 30);
  pixelOval(ctx, colors[2], -15, -64, 30, 30);
  pixelOval(ctx, colors[3], -12, -65, 23, 17);
  rect(ctx, colors[4], -8, -65, 11, 4);
  rect(ctx, colors[3], -20, -45, 10, 6);
  rect(ctx, colors[2], 8, -36, 12, 7);
  rect(ctx, colors[4], -14, -53, 5, 3);
  rect(ctx, colors[0], -1, -30, 9, 6);
  ctx.restore();
}

function roof(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string) {
  rect(ctx, "#1b2c37", x - 4, y + 17, w + 8, 8);
  for (let row = 0; row < 6; row++) {
    rect(ctx, row % 2 ? color : "#574a62", x + 15 - row * 3, y + row * 4, w - 30 + row * 6, 5);
  }
  for (let row = 1; row < 5; row++) for (let col = 0; col < 5; col++) {
    const px = x + 15 - row * 3 + col * 8 + (row % 2) * 3;
    if (px < x + w - 15 + row * 3) rect(ctx, "#92778a", px, y + row * 4, 5, 1);
  }
}

function windowPane(ctx: CanvasRenderingContext2D, x: number, y: number) {
  rect(ctx, "#21313e", x - 2, y - 2, 14, 17);
  rect(ctx, "#e5af62", x, y, 10, 12);
  rect(ctx, "#ffdc87", x + 1, y + 1, 4, 9);
  rect(ctx, "#816448", x + 5, y, 2, 12);
  rect(ctx, "#816448", x, y + 5, 10, 2);
}

function drawBuilding(ctx: CanvasRenderingContext2D, location: WorldLocation, state: IslandState, t: number) {
  const { x, y } = entrancePoint(location);
  ctx.save();
  ctx.translate(x, y - 14);
  pixelOval(ctx, "#153b3e", -33, -9, 70, 18);
  switch (location.id) {
    case "archive": {
      rect(ctx, "#524e52", -27, -39, 54, 37);
      rect(ctx, "#bca98c", -25, -36, 48, 31);
      rect(ctx, "#8a806e", 9, -35, 14, 30);
      rect(ctx, "#514451", -4, -26, 13, 26);
      rect(ctx, "#2a2a3d", -2, -24, 8, 22);
      roof(ctx, -32, -63, 64, "#62607d");
      windowPane(ctx, -22, -30);
      windowPane(ctx, 11, -30);
      rect(ctx, "#d7cba8", -29, -7, 58, 5);
      rect(ctx, "#cab174", -7, -49, 15, 11);
      rect(ctx, "#fff0c1", -5, -47, 5, 7);
      rect(ctx, "#e2cb92", 1, -47, 5, 7);
      break;
    }
    case "camp": {
      rect(ctx, "#2e4041", -28, -39, 58, 36);
      for (let row = 0; row < 8; row++) rect(ctx, row % 2 ? "#c59666" : "#b08158", -4 - row * 3, -44 + row * 5, 9 + row * 6, 5);
      rect(ctx, "#ead099", -7, -30, 15, 27);
      rect(ctx, "#393a40", -4, -25, 10, 24);
      rect(ctx, "#5d5845", 21, -28, 4, 28);
      rect(ctx, "#c9ab7f", 24, -27, 16, 11);
      rect(ctx, "#8f7561", 25, -24, 10, 2);
      rect(ctx, "#725442", -41, 1, 19, 4);
      rect(ctx, "#ad7951", -36, -4, 11, 10);
      rect(ctx, "#ffb35f", -34, -13 - Math.floor(Math.sin(t * 5) * 2), 7, 13);
      rect(ctx, "#fff0a8", -32, -9, 3, 7);
      break;
    }
    case "garden": {
      for (let index = 0; index < 4; index++) {
        const px = -28 + (index % 2) * 30, py = -39 + Math.floor(index / 2) * 24;
        rect(ctx, "#334b3d", px - 2, py - 2, 27, 21);
        rect(ctx, state.plots[index]?.watered ? "#4a3e35" : "#765a43", px, py, 23, 17);
        for (let row = 0; row < 3; row++) rect(ctx, "#403c32", px + 2, py + 3 + row * 5, 19, 1);
        const plot = state.plots[index];
        if (plot?.planted) {
          for (let sprout = 0; sprout < 3; sprout++) {
            const sx = px + 5 + sprout * 6, sy = py + 10;
            const height = 4 + Math.min(3, plot.growth) * 3;
            rect(ctx, "#86b967", sx, sy - height, 2, height);
            rect(ctx, "#b9dc87", sx - 3, sy - height + 2, 4, 3);
            rect(ctx, "#6e995a", sx + 2, sy - height + 5, 3, 3);
            if (plot.growth >= 3) rect(ctx, "#e9b5b4", sx - 1, sy - height - 1, 4, 4);
          }
        }
      }
      for (let i = 0; i < 5; i++) rect(ctx, "#bdad81", -38 + i * 19, -52, 4, 16);
      rect(ctx, "#968061", -37, -47, 79, 3);
      rect(ctx, "#425b57", 33, -8, 11, 11);
      rect(ctx, "#93b7b0", 34, -9, 9, 3);
      break;
    }
    case "quarry": {
      pixelOval(ctx, "#354454", -31, -32, 61, 31);
      pixelOval(ctx, "#5c6872", -27, -40, 48, 29);
      rect(ctx, "#7b8490", -20, -42, 23, 7);
      rect(ctx, "#99a0aa", -18, -41, 12, 3);
      crystal(ctx, -13, -7, 29);
      crystal(ctx, 10, -5, 41, "#a4cfe4");
      crystal(ctx, 27, -3, 22);
      rect(ctx, "#573f36", -36, -3, 18, 10);
      rect(ctx, "#bc9463", -36, -3, 5, 10);
      rect(ctx, "#e2b681", -35, -1, 3, 6);
      break;
    }
    case "workshop": {
      rect(ctx, "#473c3c", -28, -38, 55, 37);
      rect(ctx, "#ac8260", -26, -35, 50, 29);
      for (let row = 0; row < 5; row++) rect(ctx, "#765943", -26, -32 + row * 6, 50, 1);
      roof(ctx, -34, -61, 68, "#a36353");
      rect(ctx, "#706e72", 15, -68, 11, 23);
      rect(ctx, "#9b9693", 13, -69, 15, 5);
      rect(ctx, "#3b3535", -5, -28, 16, 26);
      rect(ctx, "#ba7755", -3, -24, 11, 21);
      rect(ctx, "#f6ba65", -1, -17, 7, 13);
      windowPane(ctx, -23, -29);
      rect(ctx, "#353947", 24, -5, 17, 6);
      rect(ctx, "#8b94a0", 23, -13, 23, 5);
      rect(ctx, "#5b6575", 29, -10, 9, 8);
      break;
    }
    case "guardian": {
      pixelOval(ctx, "#344c48", -28, -5, 58, 14);
      for (let i = 0; i < 7; i++) {
        const angle = i / 7 * Math.PI * 2;
        rect(ctx, "#7c9380", Math.cos(angle) * 25 - 4, Math.sin(angle) * 10 - 5, 9, 7);
      }
      const calm = state.battle.wins > 0;
      const bob = Math.floor(Math.sin(t * 1.8) * 2);
      rect(ctx, "#334c43", -17, -45 + bob, 35, 38);
      rect(ctx, "#65826c", -14, -48 + bob, 28, 34);
      rect(ctx, "#9bb28c", -10, -47 + bob, 20, 8);
      rect(ctx, "#4a6958", -24, -35 + bob, 11, 21);
      rect(ctx, "#4a6958", 14, -35 + bob, 11, 21);
      rect(ctx, "#7e9775", -22, -33 + bob, 6, 12);
      rect(ctx, "#b5cb97", -11, -52 + bob, 6, 8);
      rect(ctx, "#b5cb97", 6, -52 + bob, 6, 8);
      rect(ctx, "#153733", -10, -35 + bob, 7, 5);
      rect(ctx, "#153733", 4, -35 + bob, 7, 5);
      rect(ctx, calm ? "#c7e6ac" : "#f5cb73", -9, -34 + bob, 4, 3);
      rect(ctx, calm ? "#c7e6ac" : "#f5cb73", 5, -34 + bob, 4, 3);
      rect(ctx, "#a1bd91", -4, -22 + bob, 8, 6);
      rect(ctx, "#4c6555", -16, -12, 12, 10);
      rect(ctx, "#4c6555", 5, -12, 12, 10);
      break;
    }
    case "observatory": {
      rect(ctx, "#435064", -26, -39, 53, 37);
      rect(ctx, "#7d8495", -23, -34, 46, 28);
      for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? "#5d6483" : "#777b9c", -28 + i * 4, -46 - i * 3, 56 - i * 8, 5);
      rect(ctx, "#b2b6cc", -4, -65, 8, 17);
      rect(ctx, "#bcc1d6", -3, -66, 24, 7);
      rect(ctx, "#e4d7ab", 19, -68, 6, 11);
      rect(ctx, "#37364e", -6, -24, 14, 24);
      windowPane(ctx, -22, -29);
      windowPane(ctx, 11, -29);
      rect(ctx, "#b8b2d8", -28, -9, 56, 6);
      for (let i = 0; i < 3; i++) rect(ctx, state.solved.length > i ? "#ffe4a3" : "#596379", -13 + i * 11, -43, 6, 5);
      break;
    }
    case "beacon": {
      pixelOval(ctx, "#5d6469", -24, -7, 48, 13);
      rect(ctx, "#777e83", -16, -75, 32, 70);
      rect(ctx, "#d0c4aa", -13, -74, 24, 65);
      rect(ctx, "#a99880", 6, -74, 8, 65);
      rect(ctx, "#a66e5e", -14, -41, 28, 11);
      rect(ctx, "#674b48", 7, -41, 7, 11);
      rect(ctx, "#42454f", -4, -26, 10, 21);
      rect(ctx, "#77757a", -21, -77, 42, 6);
      rect(ctx, "#363c4d", -14, -96, 28, 19);
      rect(ctx, state.beaconLit ? "#ffdf89" : "#798a95", -11, -93, 21, 14);
      rect(ctx, state.beaconLit ? "#fff6d0" : "#a2b3b4", -5, -91, 6, 10);
      rect(ctx, "#535464", -15, -98, 30, 4);
      rect(ctx, "#6d6977", -11, -102, 22, 5);
      rect(ctx, "#99918a", -5, -108, 10, 7);
      rect(ctx, "#c4b797", -1, -113, 3, 6);
      rect(ctx, "#4e5962", -7, -66, 7, 11);
      rect(ctx, "#4e5962", -7, -50, 7, 7);
      break;
    }
  }
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: WorldPlayer, t: number) {
  const walk = player.moving ? Math.sin(t * 14) : 0;
  const step = Math.round(walk * 2);
  const x = Math.round(player.x), y = Math.round(player.y);
  pixelOval(ctx, "#173d40", x - 9, y - 1, 18, 7);
  // Original small explorer: a copper robot with a pale face and a blue scarf.
  rect(ctx, "#233546", x - 6, y - 11, 5, 11 + step);
  rect(ctx, "#233546", x + 2, y - 11, 5, 11 - step);
  rect(ctx, "#d39b66", x - 8, y - 21, 16, 13);
  rect(ctx, "#a8754d", x - 10, y - 18 - step, 4, 11);
  rect(ctx, "#f1bd7f", x + 7, y - 18 + step, 4, 11);
  rect(ctx, "#775440", x - 10, y - 34, 20, 15);
  rect(ctx, "#e9c48e", x - 9, y - 34, 18, 13);
  rect(ctx, "#fff0cc", x - 7, y - 32, 14, 8);
  rect(ctx, "#344957", x - 1, y - 39, 2, 5);
  rect(ctx, "#ffd480", x - 2, y - 42, 4, 4);
  const eyes = player.facing === "left" ? -3 : player.facing === "right" ? 3 : 0;
  if (player.facing === "up") {
    rect(ctx, "#b99064", x - 5, y - 30, 10, 5);
  } else {
    rect(ctx, "#263b47", x - 5 + eyes, y - 29, 3, 4);
    rect(ctx, "#263b47", x + 2 + eyes, y - 29, 3, 4);
  }
  rect(ctx, "#77bed1", x - 8, y - 22, 16, 4);
  rect(ctx, "#4a8ba9", x + 4, y - 20, 4, 10);
  rect(ctx, "#ffe3a0", x - 2, y - 15, 4, 4);
}

export interface WorldFrame {
  state: IslandState;
  player: WorldPlayer;
  camera: Camera;
  time: number;
  motion: boolean;
  path: Point[];
  destination: WorldLocation | null;
  nearby: WorldLocation | null;
}

export function createWorldPainter(): (ctx: CanvasRenderingContext2D, frame: WorldFrame) => void {
  const base = document.createElement("canvas");
  base.width = WORLD_WIDTH;
  base.height = WORLD_HEIGHT;
  const b = base.getContext("2d");
  if (b) {
    const sea = b.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    sea.addColorStop(0, "#142e47");
    sea.addColorStop(0.55, "#1c455b");
    sea.addColorStop(1, "#142f45");
    b.fillStyle = sea;
    b.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    // Distant islets and submerged shelves leave a visible shoreline around the main land.
    for (let y = 1; y < WORLD_ROWS; y++) for (let x = 1; x < WORLD_COLS; x++) {
      if (landAt(x, y)) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].some(([dx, dy]) => landAt(x + dx, y + dy));
      if (near) rect(b, "#285568", x * TILE, y * TILE, TILE, TILE);
      if (noise(x, y, 27) > 0.65) rect(b, near ? "#3b6b77" : "#254d64", x * TILE + 3, y * TILE + 9, 7 + noise(x, y) * 8, 2);
    }
    for (let y = 0; y < WORLD_ROWS; y++) for (let x = 0; x < WORLD_COLS; x++) {
      if (!landAt(x, y)) continue;
      const px = x * TILE, py = y * TILE;
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !landAt(x + dx, y + dy));
      rect(b, "#4e665c", px, py + 8, TILE, TILE);
      rect(b, edge ? "#a59b78" : "#54705b", px, py, TILE, TILE);
      rect(b, edge ? "#c0ad7b" : noise(x, y, 2) > 0.5 ? "#496b55" : "#4e7057", px + (edge ? 2 : 0), py, TILE - (edge ? 4 : 0), TILE - (edge ? 5 : 0));
      const type = terrainAt(x, y);
      if (type === "stream" || type === "bridge") {
        rect(b, "#304a4b", px - 2, py, TILE + 4, TILE);
        rect(b, "#36677a", px + 1, py, TILE - 2, TILE);
        rect(b, "#6894a0", px + 3, py + 5, 9, 2);
      }
      if (type === "path") {
        rect(b, "#716952", px, py, TILE, TILE);
        rect(b, "#bd9b68", px + 1, py + 1, TILE - 2, TILE - 2);
        rect(b, "#d2b37a", px + 3, py + 3, 8, 3);
        rect(b, "#aa895f", px + 11, py + 13, 6, 2);
      }
      if (type === "bridge") {
        rect(b, "#5f4839", px - 3, py - 1, TILE + 6, TILE + 2);
        for (let plank = 0; plank < 5; plank++) rect(b, plank % 2 ? "#bc9768" : "#aa8459", px + plank * 4, py, 3, TILE);
        rect(b, "#ddbf85", px - 2, py, TILE + 4, 2);
        rect(b, "#ddbf85", px - 2, py + TILE - 2, TILE + 4, 2);
      }
      if (type === "grass" && !edge) {
        for (let tuft = 0; tuft < 2; tuft++) {
          const gx = px + 3 + noise(x, y, tuft + 30) * 12, gy = py + 4 + noise(x, y, tuft + 33) * 11;
          rect(b, "#688266", gx, gy, 2, 3);
          rect(b, "#78916c", gx + 3, gy - 1, 2, 4);
        }
        if (noise(x, y, 37) > 0.88) {
          const color = noise(x, y, 38) > 0.5 ? "#d8bc8d" : "#c5a5b0";
          rect(b, color, px + 5, py + 8, 3, 3);
          rect(b, "#acba83", px + 6, py + 11, 1, 3);
        }
      }
    }
    // Quiet stepping stones and warm lamps beside the main trail.
    for (const [x, y] of [[13, 15], [22, 18], [26, 20], [33, 17], [38, 10]]) {
      const px = x * TILE + 15, py = y * TILE + 4;
      rect(b, "#3b4f43", px - 2, py - 17, 4, 20);
      rect(b, "#a99669", px - 5, py - 23, 10, 9);
      rect(b, "#ffe0a0", px - 3, py - 22, 6, 6);
      rect(b, "#536052", px - 6, py - 25, 12, 3);
    }
    // A landing pier on the southern shore, with an original little rowboat.
    for (let i = 0; i < 6; i++) rect(b, "#a4855d", 450, 528 + i * 5, 40, 4);
    rect(b, "#594b3d", 451, 528, 4, 32);
    rect(b, "#d1af77", 486, 528, 3, 32);
    pixelOval(b, "#876949", 497, 551, 38, 14);
    pixelOval(b, "#c0a376", 501, 551, 30, 10);
    rect(b, "#66513d", 512, 551, 4, 9);
  }

  return (ctx, frame) => {
    const { state, player, camera, path, destination, nearby } = frame;
    const t = frame.motion ? frame.time : 0;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    rect(ctx, "#142e47", 0, 0, camera.width, camera.height);
    ctx.translate(-camera.x * camera.scale, -camera.y * camera.scale);
    ctx.scale(camera.scale, camera.scale);
    ctx.drawImage(base, 0, 0);

    // The light reaches the whole sea only after the actual completion flag is saved.
    if (state.beaconLit) {
      const beacon = entrancePoint(LOCATIONS[7]);
      ctx.save();
      ctx.translate(beacon.x, beacon.y - 101);
      ctx.rotate(-0.2 + Math.sin(t * 0.18) * 0.12);
      ctx.fillStyle = "rgba(255,224,151,0.12)";
      ctx.beginPath();
      ctx.moveTo(0, -5); ctx.lineTo(-670, -120); ctx.lineTo(-670, 100); ctx.lineTo(0, 5); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < 42; i++) {
      const x = Math.floor(noise(i, 2, 80) * WORLD_WIDTH / 2) * 2;
      const y = Math.floor(noise(i, 7, 81) * WORLD_HEIGHT / 2) * 2;
      if (landAt(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
      const drift = Math.floor(Math.sin(t * 0.7 + i) * 4);
      rect(ctx, "#3d697b", x + drift, y, 8 + i % 7, 2);
      if (i % 3 === 0) rect(ctx, "#527e8b", x + 3 + drift, y + 4, 4, 1);
    }

    for (let i = 0; i < path.length; i++) {
      if (i % 2 === 0) rect(ctx, "#efd39b", path[i].x - 2, path[i].y - 2, 4, 4);
    }

    const things: { y: number; draw: () => void }[] = trees.map((tree) => ({ y: tree.y, draw: () => drawTree(ctx, tree) }));
    for (const location of LOCATIONS) things.push({ y: entrancePoint(location).y - 14, draw: () => drawBuilding(ctx, location, state, t) });
    things.push({ y: player.y, draw: () => drawPlayer(ctx, player, t) });
    things.sort((a, z) => a.y - z.y);
    for (const thing of things) thing.draw();

    for (let index = 0; index < LOCATIONS.length; index++) {
      const location = LOCATIONS[index];
      const point = entrancePoint(location);
      const isNear = nearby?.id === location.id;
      const isTarget = destination?.id === location.id;
      const rise = location.id === "beacon" ? 130 : location.id === "observatory" ? 91 : 78;
      const bob = frame.motion && isTarget ? Math.round(Math.sin(t * 3) * 2) : 0;
      rect(ctx, "#102637", point.x - 9, point.y - rise + bob, 19, 18);
      rect(ctx, isNear || isTarget ? "#ffe5ac" : location.color, point.x - 7, point.y - rise + 2 + bob, 15, 14);
      ctx.fillStyle = "#192c3b";
      ctx.font = `bold 11px ${canvasFontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(index + 1), point.x + 0.5, point.y - rise + 10 + bob);
      if (isNear || isTarget) {
        rect(ctx, location.color, point.x - 12, point.y + 2, 25, 2);
        rect(ctx, location.color, point.x - 12, point.y - 4, 2, 6);
        rect(ctx, location.color, point.x + 11, point.y - 4, 2, 6);
      }
    }

    for (let i = 0; i < 16; i++) {
      const x = 120 + noise(i, 1, 92) * 700 + Math.sin(t * 0.35 + i * 2) * 7;
      const y = 180 + noise(i, 2, 93) * 290 + Math.cos(t * 0.5 + i) * 5;
      ctx.globalAlpha = 0.4 + (Math.sin(t * 1.4 + i * 1.7) + 1) * 0.25;
      rect(ctx, "#edcf83", x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  };
}
