import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addMember,
  addNodeAt,
  checkDeck,
  commit,
  designCost,
  emptyDesign,
  newHistory,
  parseDesign,
  pruneLooseNodes,
  redo,
  removeNode,
  serializeDesign,
  snap,
  undo,
} from "./design";
import { LEVELS, getLevel } from "./levels";

const L = getLevel("potok");

test("emptyDesign contains the locked bank supports", () => {
  const d = emptyDesign(L);
  assert.equal(d.nodes.length, 2);
  assert.ok(d.nodes.every((n) => n.locked && n.support));
});

test("snap rounds to the half-metre grid", () => {
  assert.equal(snap(1.26), 1.5);
  assert.equal(snap(-0.2), -0);
});

test("addNodeAt reuses a node on the same spot and rejects ground and limits", () => {
  let d = emptyDesign(L);
  const r = addNodeAt(d, L, 0.1, 0.1);
  assert.equal(r.nodeId, 1);
  assert.equal(r.design, d);
  assert.equal(addNodeAt(d, L, -3, -3).error, "outOfArea");
  assert.equal(addNodeAt(d, L, 4, 50).error, "outOfArea");
  for (let i = 0; i < 40; i++) d = addNodeAt(d, L, 1 + (i % 6) * 0.5, 1 + Math.floor(i / 6) * 0.5).design;
  assert.ok(d.nodes.length <= L.maxNodes);
  assert.equal(addNodeAt(d, L, 7, 11).error, d.nodes.length >= L.maxNodes ? "nodeLimit" : undefined);
});

test("addMember validates duplicates, length, material and deck slope", () => {
  let d = emptyDesign(L);
  const a = addNodeAt(d, L, 2, 0);
  d = a.design;
  const b = addNodeAt(d, L, 2, 2);
  d = b.design;
  assert.equal(addMember(d, L, a.nodeId!, a.nodeId!, "wood").error, "same");
  assert.equal(addMember(d, L, a.nodeId!, b.nodeId!, "cable").error, "material");
  assert.equal(addMember(d, L, a.nodeId!, b.nodeId!, "road").error, "deckSlope");
  const ok = addMember(d, L, a.nodeId!, b.nodeId!, "wood");
  assert.ok(ok.memberId);
  d = ok.design;
  assert.equal(addMember(d, L, b.nodeId!, a.nodeId!, "wood").error, "duplicate");
  const far = addNodeAt(d, L, 8, 6);
  d = far.design;
  assert.equal(addMember(d, L, a.nodeId!, far.nodeId!, "wood").error, "tooLong");
});

test("cost counts members by length and paid supports", () => {
  const level = getLevel("rokle");
  let d = emptyDesign(level);
  const n = addNodeAt(d, level, 0, -2); // kotva za příplatek
  d = n.design;
  assert.equal(designCost(d).supports, 250);
  const m = addNodeAt(d, level, 4, 0);
  d = m.design;
  d = addMember(d, level, 1, m.nodeId!, "road").design;
  assert.equal(designCost(d).members, 4 * 150);
});

test("removeNode removes attached members, locked nodes stay, loose nodes are pruned", () => {
  let d = emptyDesign(L);
  const a = addNodeAt(d, L, 4, 0);
  d = a.design;
  d = addMember(d, L, 1, a.nodeId!, "road").design;
  assert.equal(removeNode(d, 1), d);
  d = removeNode(d, a.nodeId!);
  assert.equal(d.members.length, 0);
  const lone = addNodeAt(d, L, 3, 3).design;
  assert.equal(pruneLooseNodes(lone).nodes.length, 2);
});

test("checkDeck demands a gapless road from bank to bank", () => {
  let d = emptyDesign(L);
  const mid = addNodeAt(d, L, 4, 0);
  d = mid.design;
  d = addMember(d, L, 1, mid.nodeId!, "road").design;
  assert.equal(checkDeck(d, L).ok, false);
  d = addMember(d, L, mid.nodeId!, 2, "road").design;
  assert.equal(checkDeck(d, L).ok, true);
});

test("history supports undo, redo and drops redo branch on new commit", () => {
  let h = newHistory(1);
  h = commit(h, 2);
  h = commit(h, 3);
  h = undo(h);
  assert.equal(h.present, 2);
  h = redo(h);
  assert.equal(h.present, 3);
  h = undo(undo(h));
  assert.equal(h.present, 1);
  h = commit(h, 9);
  assert.deepEqual(h.future, []);
  assert.equal(undo(newHistory(0)).present, 0);
  assert.equal(commit(h, h.present), h);
});

test("serialize and parse round-trip; garbage is rejected or sanitized", () => {
  let d = emptyDesign(L);
  const a = addNodeAt(d, L, 4, 0);
  d = a.design;
  d = addMember(d, L, 1, a.nodeId!, "road").design;
  const back = parseDesign(serializeDesign(L.id, d), L);
  assert.deepEqual(back, d);
  assert.equal(parseDesign("{nope", L), null);
  assert.equal(parseDesign(null, L), null);
  assert.equal(parseDesign(serializeDesign("rokle", d), L), null);
  const evil = JSON.stringify({
    v: 1,
    levelId: L.id,
    design: {
      nodes: [{ id: 9, x: 1e9, y: 0 }, { id: 10, x: 4, y: 0 }, { id: 11, x: "a", y: 0 }].slice(0, 2),
      members: [
        { id: 20, a: 10, b: 10, mat: "road" },
        { id: 21, a: 10, b: 1, mat: "unobtainium" },
        { id: 22, a: 10, b: 1, mat: "road" },
        { id: 23, a: 1, b: 10, mat: "road" },
      ],
    },
  });
  const p = parseDesign(evil, L)!;
  assert.equal(p.nodes.length, 3);
  assert.equal(p.members.length, 1);
});

test("every level has bank anchors and sensible numbers", () => {
  for (const l of LEVELS) {
    assert.ok(l.anchors.some((a) => a.preplaced && a.x === 0));
    assert.ok(l.anchors.some((a) => a.preplaced && a.x === l.span));
    assert.ok(l.maxNodes >= 20);
    assert.ok(l.materials.includes("road"));
  }
});
