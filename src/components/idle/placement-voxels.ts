type Placement = readonly [id: string, x: number, y: number, rotation: 0 | 1];
export type PlacementVoxel = { item: Placement; mode: "assemble" | "break"; progress: number };
type Rect = { x: number; y: number; w: number; h: number };

const DURATION = .86;
const LIMIT = 56;
const keyOf = (item: Placement) => item.join("|");

/** Track committed item changes and leave the initial map fully visible. */
export function createPlacementVoxels() {
  let previous: readonly Placement[] | null = null;
  let active: { item: Placement; mode: PlacementVoxel["mode"]; time: number }[] = [];
  return (items: readonly Placement[], time: number, enabled: boolean): PlacementVoxel[] => {
    if (!enabled) {
      previous = items;
      active = [];
      return [];
    }
    active = active.filter((effect) => time - effect.time < DURATION);
    if (previous && items !== previous) {
      const oldKeys = new Set(previous.map(keyOf)), newKeys = new Set(items.map(keyOf));
      for (const item of previous) {
        if (!newKeys.has(keyOf(item))) active.push({ item, mode: "break", time });
      }
      for (const item of items) {
        if (!oldKeys.has(keyOf(item))) active.push({ item, mode: "assemble", time });
      }
      // A repeated edit to a cell supersedes its earlier effect.
      const last = new Map(active.map((effect) => [keyOf(effect.item), effect]));
      active = [...last.values()].slice(-LIMIT);
    }
    previous = items;
    return active.map(({ item, mode, time: start }) => ({ item, mode, progress: (time - start) / DURATION }));
  };
}

export function paintVoxelPlacement(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  progress: number,
  entering: boolean,
  paint: () => void,
) {
  const phase = entering ? progress * 1.6 : 1 - progress * 1.75;
  if (phase >= 1) {
    paint();
    return;
  }
  if (phase <= 0) return;
  const cell = Math.max(4, Math.max(bounds.w, bounds.h) / 11);
  const rows = Math.ceil(bounds.h / cell);
  const cols = Math.ceil(bounds.w / cell);
  ctx.save();
  ctx.beginPath();
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = 0; x < cols; x++) {
      const delay = .63 * (1 - (y + 1) / rows) + ((x * 13 + y * 31) % 17) / 51;
      if (phase >= delay) ctx.rect(bounds.x + x * cell, bounds.y + y * cell, cell + .06, cell + .06);
    }
  }
  ctx.clip();
  paint();
  ctx.restore();
}

export function drawPlacementFragments(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  effect: PlacementVoxel,
) {
  const t = effect.progress;
  if (t <= 0 || t >= 1) return;
  const cubePalette = effect.mode === "assemble" ? ["#d9b677", "#c1e9d8", "#87c9b0"]
    : ["#ce9e7a", "#e7bb9c", "#b88a95"];
  ctx.save();
  for (let i = 0; i < 21; i++) {
    const local = Math.max(0, Math.min(1, (t - (i % 7) * .023) * 1.23));
    if (local <= 0 || local >= 1) continue;
    const angle = i * 2.4;
    const ring = size * (.16 + (i % 9) * .08);
    const outward = effect.mode === "assemble" ? 1 - local : local;
    const bx = x + Math.cos(angle) * ring * outward;
    const by = y + Math.sin(angle) * ring * .44 * outward
      - size * (effect.mode === "assemble" ? (1 - local ** 2) * (.44 + (i % 5) * .22) : Math.sin(local * Math.PI) * .96);
    const side = Math.max(1.8, size * (.042 + (i % 3) * .016));
    const a = side * .56, b = side * .35;
    ctx.globalAlpha = Math.min(1, Math.sin(Math.PI * local) * 1.55);
    ctx.beginPath();
    ctx.moveTo(bx - a, by);
    ctx.lineTo(bx, by - b);
    ctx.lineTo(bx + a, by);
    ctx.lineTo(bx, by + b);
    ctx.closePath();
    ctx.fillStyle = cubePalette[i % 3];
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + a, by);
    ctx.lineTo(bx, by + b);
    ctx.lineTo(bx, by + b + side * .56);
    ctx.lineTo(bx + a, by + side * .56);
    ctx.closePath();
    ctx.fillStyle = "#798b9d";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - a, by);
    ctx.lineTo(bx, by + b);
    ctx.lineTo(bx, by + b + side * .56);
    ctx.lineTo(bx - a, by + side * .56);
    ctx.closePath();
    ctx.fillStyle = "#a9b5b6";
    ctx.fill();
  }
  ctx.restore();
}
