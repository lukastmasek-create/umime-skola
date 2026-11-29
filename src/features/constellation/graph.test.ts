import test from "node:test";
import assert from "node:assert/strict";
import { CURATED_EDGES } from "./edges.ts";
import { buildAdjacency, depths, dependentsOf, hasCycle, learningPath, prerequisitesOf, searchNodes, shortestPath, topologicalOrder, validateEdges } from "./graph.ts";
import { aggregateMastery, titleOverlap } from "./progress.ts";
import { computeLayout } from "./layout.ts";
import { getMaterialSubjects, getTopics } from "../../lib/materials/index.ts";
import type { ConceptNode, PrereqEdge } from "./types.ts";

const nodes: ConceptNode[] = [];
for (const s of getMaterialSubjects()) for (const t of getTopics(s.slug)) nodes.push({ id: `${s.slug}/${t.slug}`, subject: s.slug, slug: t.slug, title: t.title, level: t.level });
const ids = new Set(nodes.map((n) => n.id));
const adj = buildAdjacency([...ids], CURATED_EDGES);

test("hrany předpokladů míří jen na existující témata materiálů a mají odůvodnění", () => {
  assert.deepEqual(validateEdges(ids, CURATED_EDGES), []);
  assert.ok(CURATED_EDGES.length > 100);
});

test("předpoklady netvoří cyklus", () => {
  assert.equal(hasCycle(adj), false);
  const order = topologicalOrder(adj)!;
  const index = new Map(order.map((id, i) => [id, i]));
  for (const e of CURATED_EDGES) assert.ok(index.get(e.from)! < index.get(e.to)!, `${e.from} -> ${e.to}`);
});

test("detekce cyklu na malém grafu", () => {
  const e = (from: string, to: string): PrereqEdge => ({ from, to, kind: "pojmy", basis: "test test test", source: "curated" });
  assert.equal(hasCycle(buildAdjacency(["a", "b", "c"], [e("a", "b"), e("b", "c"), e("c", "a")])), true);
  assert.equal(hasCycle(buildAdjacency(["a", "b", "c"], [e("a", "b"), e("b", "c")])), false);
  assert.ok(validateEdges(new Set(["a"]), [e("a", "a")]).length > 0);
});

test("zlomky -> procenta -> poměr -> funkce: cesta existuje", () => {
  const path = shortestPath(adj, "matematika/zlomky-zaklad", "matematika/funkce-soustavy");
  assert.ok(path.length >= 3);
  assert.equal(path[0], "matematika/zlomky-zaklad");
  assert.equal(path.at(-1), "matematika/funkce-soustavy");
  for (let i = 1; i < path.length; i++) assert.ok(adj.out.get(path[i - 1])!.includes(path[i]));
  assert.deepEqual(shortestPath(adj, "matematika/funkce-soustavy", "matematika/zlomky-zaklad"), []);
  assert.deepEqual(shortestPath(adj, "fyzika/newtonovy-zakony", "fyzika/newtonovy-zakony"), ["fyzika/newtonovy-zakony"]);
});

test("předpoklady a navazující témata jsou navzájem inverzní", () => {
  const pre = prerequisitesOf(adj, "matematika/procenta-pomer-umera");
  assert.ok(pre.has("matematika/zlomky-zaklad") && pre.has("matematika/nasobeni-deleni"));
  assert.ok(!pre.has("matematika/procenta-pomer-umera"));
  for (const p of pre) assert.ok(dependentsOf(adj, p).has("matematika/procenta-pomer-umera"));
});

test("pořadí učení: předpoklady před cílem, známé se přeskočí", () => {
  const target = "matematika/funkce-soustavy";
  const path = learningPath(adj, target);
  assert.equal(path.at(-1), target);
  const pos = new Map(path.map((id, i) => [id, i]));
  for (const e of CURATED_EDGES) if (pos.has(e.from) && pos.has(e.to)) assert.ok(pos.get(e.from)! < pos.get(e.to)!);
  const skipped = learningPath(adj, target, new Set(["matematika/zlomky-zaklad"]));
  assert.ok(!skipped.includes("matematika/zlomky-zaklad") && skipped.length < path.length);
});

test("hloubka roste podél hran", () => {
  const d = depths(adj);
  for (const e of CURATED_EDGES) assert.ok(d.get(e.to)! > d.get(e.from)!);
});

test("hledání bez diakritiky", () => {
  const hit = searchNodes(nodes, "zlomky");
  assert.ok(hit.some((n) => n.id === "matematika/zlomky-zaklad"));
  assert.equal(searchNodes(nodes, "").length, 0);
  assert.ok(searchNodes(nodes, "ohmuv").some((n) => n.slug.includes("ohmuv")));
});

test("pokrok: bez výsledku není záznam, s výsledkem se sloučí odpovídající kurzy", () => {
  const topics = [
    { id: "matematika/zlomky-zaklad", subject: "matematika", title: "Zlomky" },
    { id: "matematika/desetinna-cisla", subject: "matematika", title: "Desetinná čísla" },
    { id: "fyzika/sila-a-pohyb", subject: "fyzika", title: "Síla a pohyb" },
  ];
  const courses = [
    { id: "c1", title: "Zlomků hrou", subject: "MATEMATIKA" },
    { id: "c2", title: "Zlomky 2", subject: "MATEMATIKA" },
    { id: "c3", title: "Desetinná čísla", subject: "MATEMATIKA" },
  ];
  const results = { c1: { tests: 2, best: 70, last: "2026-01-02" }, c2: { tests: 1, best: 90, last: "2026-02-01" } };
  const m = aggregateMastery(topics, courses, results, (c) => (c.subject === "MATEMATIKA" ? "matematika" : null));
  assert.deepEqual(Object.keys(m), ["matematika/zlomky-zaklad"]);
  assert.equal(m["matematika/zlomky-zaklad"].best, 90);
  assert.equal(m["matematika/zlomky-zaklad"].tests, 3);
  assert.equal(m["matematika/zlomky-zaklad"].last, "2026-02-01");
  assert.equal(m["matematika/desetinna-cisla"], undefined);
  assert.equal(aggregateMastery(topics, courses, {}, () => "matematika")["matematika/zlomky-zaklad"], undefined);
  assert.equal(titleOverlap("Zlomky", "Zlomků"), 1);
  assert.equal(titleOverlap("Síla a pohyb", "Dějiny"), 0);
});

test("rozložení: každý uzel má konečnou polohu", () => {
  const order = [...new Set(nodes.map((n) => n.subject))];
  const pos = computeLayout(nodes, CURATED_EDGES, order);
  assert.equal(pos.size, nodes.length);
  for (const p of pos.values()) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
});

test("pásma zvládnutí", async () => {
  const { masteryBand } = await import("./progress.ts");
  assert.equal(masteryBand(undefined), "none");
  assert.equal(masteryBand({ best: 85, tests: 1, last: null, courses: [] }), "mastered");
  assert.equal(masteryBand({ best: 60, tests: 1, last: null, courses: [] }), "progress");
  assert.equal(masteryBand({ best: 10, tests: 1, last: null, courses: [] }), "start");
});
