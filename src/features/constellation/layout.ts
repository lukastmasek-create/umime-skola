import { buildAdjacency, depths } from "./graph";
import type { ConceptNode, PrereqEdge } from "./types";

export type Pos = { x: number; y: number };

// Deterministický rozklad: předměty jsou na kruhu, v každém předmětu se uzly řadí podle hloubky předpokladů,
// potom několik kroků silového vyrovnání (pružiny hran, odpuzování, přitahování ke středu předmětu).

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function computeLayout(nodes: ConceptNode[], edges: PrereqEdge[], subjectOrder: string[]): Map<string, Pos> {
  const adj = buildAdjacency(nodes.map((n) => n.id), edges);
  const depth = depths(adj);
  const R = 150 + subjectOrder.length * 38;
  const center = new Map<string, Pos>();
  subjectOrder.forEach((s, i) => {
    const a = (i / subjectOrder.length) * Math.PI * 2 - Math.PI / 2;
    center.set(s, { x: Math.cos(a) * R, y: Math.sin(a) * R });
  });
  const rnd = rng(12345);
  const pos = new Map<string, Pos>();
  const bySubject = new Map<string, ConceptNode[]>();
  for (const n of nodes) (bySubject.get(n.subject) ?? bySubject.set(n.subject, []).get(n.subject)!).push(n);
  for (const [s, list] of bySubject) {
    const c = center.get(s) ?? { x: 0, y: 0 };
    const outward = Math.atan2(c.y, c.x);
    list.forEach((n, i) => {
      // Hloubka posouvá uzel ve směru od středu mapy, takže základy jsou blíž středu a pokročilá témata vně.
      const d = depth.get(n.id) ?? 0;
      const ang = outward + (i - list.length / 2) * 0.35 + (rnd() - 0.5) * 0.2;
      pos.set(n.id, { x: c.x + Math.cos(outward) * d * 34 + Math.cos(ang + Math.PI / 2) * (i - list.length / 2) * 22 + (rnd() - 0.5) * 10, y: c.y + Math.sin(outward) * d * 34 + Math.sin(ang + Math.PI / 2) * (i - list.length / 2) * 22 + (rnd() - 0.5) * 10 });
    });
  }
  const ids = nodes.map((n) => n.id);
  const subj = new Map(nodes.map((n) => [n.id, n.subject]));
  for (let it = 0; it < 120; it++) {
    const cool = 1 - it / 140;
    const force = new Map<string, Pos>(ids.map((id) => [id, { x: 0, y: 0 }]));
    for (let i = 0; i < ids.length; i++) {
      const a = pos.get(ids[i])!;
      const fa = force.get(ids[i])!;
      for (let j = i + 1; j < ids.length; j++) {
        const b = pos.get(ids[j])!;
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 > 90 * 90) continue;
        if (d2 < 1) {
          dx = rnd() - 0.5;
          dy = rnd() - 0.5;
          d2 = 1;
        }
        const d = Math.sqrt(d2);
        const f = ((90 - d) / 90) * 5;
        const fb = force.get(ids[j])!;
        fa.x += (dx / d) * f;
        fa.y += (dy / d) * f;
        fb.x -= (dx / d) * f;
        fb.y -= (dy / d) * f;
      }
    }
    for (const e of edges) {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const f = (d - 70) * 0.04;
      const fa = force.get(e.from)!;
      const fb = force.get(e.to)!;
      fa.x += (dx / d) * f;
      fa.y += (dy / d) * f;
      fb.x -= (dx / d) * f;
      fb.y -= (dy / d) * f;
    }
    for (const id of ids) {
      const p = pos.get(id)!;
      const f = force.get(id)!;
      const c = center.get(subj.get(id)!) ?? { x: 0, y: 0 };
      f.x += (c.x - p.x) * 0.012;
      f.y += (c.y - p.y) * 0.012;
      p.x += Math.max(-8, Math.min(8, f.x)) * cool;
      p.y += Math.max(-8, Math.min(8, f.y)) * cool;
    }
  }
  return pos;
}
