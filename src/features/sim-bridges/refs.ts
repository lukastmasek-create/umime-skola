import { addMember, addNodeAt, emptyDesign } from "./design";
import type { BridgeDesign, MaterialId } from "./engine";
import type { Level } from "./levels";

/** Vzorová Warrenova příhradovina (pro testy a ověření, že úrovně jdou splnit). */
export function warren(level: Level, bay: number, height: number, chord: MaterialId, diag: MaterialId): BridgeDesign {
  let d = emptyDesign(level);
  const n = Math.round(level.span / bay);
  const bottom: number[] = [];
  const top: number[] = [];
  const add = (x: number, y: number) => {
    const r = addNodeAt(d, level, x, y);
    d = r.design;
    return r.nodeId!;
  };
  for (let i = 0; i <= n; i++) bottom.push(add(i * bay, 0));
  for (let i = 0; i < n; i++) top.push(add(i * bay + bay / 2, height));
  const link = (a: number, b: number, m: MaterialId) => {
    d = addMember(d, level, a, b, m).design;
  };
  for (let i = 0; i < n; i++) link(bottom[i], bottom[i + 1], "road");
  for (let i = 0; i < n - 1; i++) link(top[i], top[i + 1], chord);
  for (let i = 0; i < n; i++) {
    link(bottom[i], top[i], diag);
    link(top[i], bottom[i + 1], diag);
  }
  return d;
}
