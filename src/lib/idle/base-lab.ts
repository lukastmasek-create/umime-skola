import {
  BASE_SIZE, computeBase, connectedModules, footprint, getModule, occupancy,
  type BaseState, type Bonus, type ModuleDef, type Placed,
} from "./base";

// Geometry only. The lab can study a locked module but never pretends that the
// player can buy it. There is deliberately no build, inventory or write path.
function socket(items: Placed[], module: ModuleDef): Placed | undefined {
  const occ = occupancy(items);
  const core = items.find(([id]) => id === "core");
  if (!core) return;
  const candidates: Placed[] = [];
  for (const rot of [0, 1] as const) {
    const [w, h] = footprint(module, rot);
    if (rot && w === h) continue;
    for (let y = 0; y <= BASE_SIZE - h; y++) {
      cell: for (let x = 0; x <= BASE_SIZE - w; x++) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          if (occ.has((y + j) * BASE_SIZE + x + i)) continue cell;
        }
        candidates.push([module.id, x, y, rot]);
      }
    }
  }

  // Keep the first test position fixed while changing the second module.
  // Prefer sites near command; check edge contacts with the game's own graph.
  const distance = ([, x, y, rot]: Placed) => {
    const [w, h] = footprint(module, rot);
    return Math.abs(x + w / 2 - core[1] - 1) + Math.abs(y + h / 2 - core[2] - 1);
  };
  return candidates.sort((a, b) => distance(a) - distance(b))
    .find((entry) => connectedModules([...items, entry])[items.length]);
}

export function previewBase(state: BaseState, bonus: Bonus, firstId: string, secondId = "") {
  const before = computeBase(state, bonus);
  const items = state.items.slice();
  let blocked = "";
  for (const id of [firstId, secondId]) {
    if (!id) break;
    const def = getModule(id);
    const site = def && def.id !== "core" ? socket(items, def) : undefined;
    if (!site) {
      blocked = id;
      break;
    }
    items.push(site);
  }
  const after = computeBase({ ...state, items }, bonus);
  const reconnected = before.connected.filter((active, i) => !active && after.connected[i]).length;
  return { before, after, items, blocked, reconnected };
}
