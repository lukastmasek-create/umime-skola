import type { ConceptNode, PrereqEdge } from "./types";

// Čisté pomocné funkce nad grafem předpokladů (bez DOM a bez serveru, aby šly testovat).

export type Adjacency = { out: Map<string, string[]>; inn: Map<string, string[]> };

export function buildAdjacency(nodeIds: string[], edges: PrereqEdge[]): Adjacency {
  const out = new Map<string, string[]>();
  const inn = new Map<string, string[]>();
  for (const id of nodeIds) {
    out.set(id, []);
    inn.set(id, []);
  }
  for (const e of edges) {
    out.get(e.from)?.push(e.to);
    inn.get(e.to)?.push(e.from);
  }
  return { out, inn };
}

/** Topologické pořadí (Kahnův algoritmus). Vrací null, pokud graf obsahuje cyklus. */
export function topologicalOrder(adj: Adjacency): string[] | null {
  const indeg = new Map<string, number>();
  for (const [id, ins] of adj.inn) indeg.set(id, ins.length);
  const queue = [...indeg].filter(([, d]) => d === 0).map(([id]) => id);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of adj.out.get(id) ?? []) {
      const d = (indeg.get(next) ?? 0) - 1;
      indeg.set(next, d);
      if (d === 0) queue.push(next);
    }
  }
  return order.length === indeg.size ? order : null;
}

export const hasCycle = (adj: Adjacency) => topologicalOrder(adj) === null;

function reach(start: string, next: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const stack = [start];
  while (stack.length) {
    const id = stack.pop()!;
    for (const n of next.get(id) ?? []) {
      if (!seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return seen;
}

/** Všechny (i nepřímé) předpoklady pojmu. */
export const prerequisitesOf = (adj: Adjacency, id: string) => reach(id, adj.inn);
/** Vše, co na pojmu staví. */
export const dependentsOf = (adj: Adjacency, id: string) => reach(id, adj.out);

/** Nejkratší cesta po hranách „předpoklad → navazující“ (BFS). Prázdné pole = cesta neexistuje. */
export function shortestPath(adj: Adjacency, from: string, to: string): string[] {
  if (from === to) return [from];
  const prev = new Map<string, string>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const id = queue.shift()!;
    for (const n of adj.out.get(id) ?? []) {
      if (seen.has(n)) continue;
      seen.add(n);
      prev.set(n, id);
      if (n === to) {
        const path = [to];
        let cur = to;
        while (prev.has(cur)) {
          cur = prev.get(cur)!;
          path.push(cur);
        }
        return path.reverse();
      }
      queue.push(n);
    }
  }
  return [];
}

/**
 * Doporučené pořadí učení k cíli: všechny předpoklady cíle (topologicky seřazené), pak cíl.
 * `known` jsou pojmy, u kterých máme doloženo zvládnutí a které se přeskočí.
 */
export function learningPath(adj: Adjacency, target: string, known: Set<string> = new Set()): string[] {
  const need = prerequisitesOf(adj, target);
  const order = topologicalOrder(adj) ?? [];
  const list = order.filter((id) => need.has(id) && !known.has(id));
  return [...list, target];
}

/** Hloubka = nejdelší řetěz předpokladů pod pojmem (0 = bez předpokladů). Při cyklu vrací prázdnou mapu. */
export function depths(adj: Adjacency): Map<string, number> {
  const order = topologicalOrder(adj);
  const d = new Map<string, number>();
  if (!order) return d;
  for (const id of order) {
    let best = 0;
    for (const p of adj.inn.get(id) ?? []) best = Math.max(best, (d.get(p) ?? 0) + 1);
    d.set(id, best);
  }
  return d;
}

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

/** Vyhledávání pojmů podle názvu a předmětu (bez ohledu na diakritiku a velikost písmen). */
export function searchNodes(nodes: ConceptNode[], query: string, subjectLabel: (slug: string) => string = (s) => s): ConceptNode[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return nodes
    .filter((n) => {
      const hay = fold(`${n.title} ${subjectLabel(n.subject)} ${n.slug.replace(/-/g, " ")}`);
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => {
      const fa = fold(a.title).startsWith(fold(query)) ? 0 : 1;
      const fb = fold(b.title).startsWith(fold(query)) ? 0 : 1;
      return fa - fb || a.title.localeCompare(b.title, "cs");
    });
}

/** Ověření dat: vrací seznam chyb (prázdný = v pořádku). */
export function validateEdges(nodeIds: Set<string>, edges: PrereqEdge[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const e of edges) {
    const key = `${e.from}>${e.to}`;
    if (!nodeIds.has(e.from)) errors.push(`neznámý začátek ${e.from}`);
    if (!nodeIds.has(e.to)) errors.push(`neznámý konec ${e.to}`);
    if (e.from === e.to) errors.push(`smyčka ${e.from}`);
    if (seen.has(key)) errors.push(`duplicita ${key}`);
    seen.add(key);
    if (!e.basis || e.basis.trim().length < 10) errors.push(`chybí odůvodnění ${key}`);
    if (e.source !== "curated") errors.push(`chybí zdroj ${key}`);
  }
  return errors;
}
