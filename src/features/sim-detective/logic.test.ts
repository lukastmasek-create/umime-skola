import assert from "node:assert/strict";
import { test } from "node:test";
import {
  conflictBetween,
  checkLink,
  checkPlacement,
  evaluateAccusation,
  findConflicts,
  fullySupported,
  hasOpportunity,
  solve,
  validateMystery,
  type Accusation,
  type ItemKey,
} from "./logic.ts";
import { MYSTERIES } from "./mysteries/index.ts";
import { accuseMessages, linkMessages, pillarName, placementMessages } from "./text.ts";
import type { Mystery } from "./types.ts";

/** Vše, co jde ve hře získat: simuluje procházení míst a rozhovorů do ustáleného stavu. */
function reachable(m: Mystery) {
  const evidence = new Set<string>();
  const statements = new Set<string>();
  for (const p of m.places) for (const s of p.spots) if (s.evidenceId) evidence.add(s.evidenceId);
  let changed = true;
  while (changed) {
    changed = false;
    const before = evidence.size + statements.size;
    for (const id of [...evidence]) for (const st of m.evidence.find((e) => e.id === id)?.statements ?? []) statements.add(st);
    for (const w of m.witnesses) {
      const seen = new Set<string>(["start"]);
      const queue = ["start"];
      while (queue.length) {
        const node = w.nodes[queue.pop() as string];
        for (const c of node.choices) {
          if (c.requires && !evidence.has(c.requires)) continue;
          for (const r of c.reveals ?? []) statements.add(r);
          for (const g of c.gives ?? []) evidence.add(g);
          if (c.next && !seen.has(c.next)) {
            seen.add(c.next);
            queue.push(c.next);
          }
        }
      }
    }
    changed = evidence.size + statements.size > before;
  }
  return { evidence: [...evidence], statements: [...statements] };
}

const known = (m: Mystery) => reachable(m);

for (const m of MYSTERIES) {
  test(`${m.id}: datový popis je konzistentní a má právě jedno plně podložené řešení`, () => {
    assert.deepEqual(validateMystery(m), []);
    assert.deepEqual(solve(m), [m.solution.culpritId]);
    for (const s of m.suspects) assert.equal(fullySupported(m, s.id), s.id === m.solution.culpritId, s.id);
  });

  test(`${m.id}: hráč se dostane ke všem důkazům a výpovědím`, () => {
    const r = reachable(m);
    assert.equal(r.evidence.length, m.evidence.length);
    assert.equal(r.statements.length, m.statements.length);
  });

  test(`${m.id}: viník má příležitost, všichni ostatní jsou buď zbaveni, nebo jim něco chybí`, () => {
    assert.ok(hasOpportunity(m, m.solution.culpritId));
    for (const s of m.suspects.filter((x) => x.id !== m.solution.culpritId)) {
      const cleared = m.evidence.some((e) => e.clears?.includes(s.id));
      const e = m.evidence.map((x) => x.id);
      const proves = new Set(m.evidence.flatMap((x) => x.proves ?? []).filter((p) => p.suspect === s.id).map((p) => p.pillar));
      assert.ok(cleared || proves.size < 3 || !hasOpportunity(m, s.id), `${s.id} by byl taky podložený (${e.length})`);
    }
  });

  test(`${m.id}: rozpory v časové ose jsou záměrné a rozumně typované`, () => {
    const c = findConflicts(m.statements);
    assert.ok(c.some((x) => x.kind === "lie" && x.a.suspectId === m.solution.culpritId));
    assert.ok(c.some((x) => x.kind === "dispute"));
    assert.ok(!c.some((x) => x.kind === "impossible"));
    // nikdo nevinný nemá ověřený záznam, který by vyvracel jeho vlastní tvrzení
    for (const x of c.filter((y) => y.kind === "lie")) {
      const liar = x.a.verified ? x.b : x.a;
      assert.ok(!liar.verified);
    }
  });

  test(`${m.id}: obvinění viníka se všemi důkazy dostane A a správný motiv`, () => {
    const k = known(m);
    const proof = m.evidence.filter((e) => e.proves?.some((p) => p.suspect === m.solution.culpritId)).map((e) => e.id);
    const acc: Accusation = { suspectId: m.solution.culpritId, motiveId: m.solution.motiveId, evidenceIds: proof };
    const v = evaluateAccusation(m, acc, k, accuseMessages);
    assert.equal(v.grade, "A");
    assert.equal(v.stars, 3);
    assert.equal(v.provenCount, 3);
  });

  test(`${m.id}: správný viník bez důkazů je jen štěstí (C), s částí důkazů B`, () => {
    const k = known(m);
    const proof = m.evidence.filter((e) => e.proves?.some((p) => p.suspect === m.solution.culpritId)).map((e) => e.id);
    const c = evaluateAccusation(m, { suspectId: m.solution.culpritId, motiveId: m.solution.motiveId, evidenceIds: [proof[0]] }, k, accuseMessages);
    assert.equal(c.grade, "C");
    const b = evaluateAccusation(m, { suspectId: m.solution.culpritId, motiveId: m.solution.motiveId, evidenceIds: proof.slice(0, 2) }, k, accuseMessages);
    assert.equal(b.grade, "B");
    const wrongMotive = evaluateAccusation(m, { suspectId: m.solution.culpritId, motiveId: m.motives.find((o) => o.id !== m.solution.motiveId)!.id, evidenceIds: proof }, k, accuseMessages);
    assert.equal(wrongMotive.grade, "B");
    assert.ok(wrongMotive.issues.some((i) => i.severity === "mistake"));
  });

  test(`${m.id}: každý nevinný a náhoda skončí známkou D s vysvětlením chyby`, () => {
    const k = known(m);
    const all = k.evidence;
    for (const s of m.suspects.filter((x) => x.id !== m.solution.culpritId)) {
      const v = evaluateAccusation(m, { suspectId: s.id, motiveId: m.motives[0].id, evidenceIds: all }, k, accuseMessages);
      assert.equal(v.grade, "D", s.id);
      assert.ok(v.issues.length >= 2);
      assert.ok(m.wrong[s.id].length > 40);
      const cleared = m.evidence.some((e) => e.clears?.includes(s.id));
      assert.equal(v.issues.some((i) => i.technique === "confirmation"), cleared, `${s.id}: konfirmační zkreslení`);
    }
    const acc = evaluateAccusation(m, { suspectId: null, motiveId: null, evidenceIds: all }, k, accuseMessages);
    assert.equal(acc.grade, "D");
  });

  test(`${m.id}: provázek 'odporuje' sedí jen na skutečný rozpor a 'potvrzuje' kontroluje společnou osobu`, () => {
    const conflicts = findConflicts(m.statements);
    const lie = conflicts.find((c) => c.kind === "lie" && c.a.suspectId === m.solution.culpritId)!;
    const sa: ItemKey = `s:${(lie.a.verified ? lie.b : lie.a).id}`;
    const sb: ItemKey = `s:${(lie.a.verified ? lie.a : lie.b).id}`;
    assert.ok(checkLink(m, sa, sb, "contradicts", linkMessages).ok);
    assert.ok(!checkLink(m, sa, sb, "supports", linkMessages).ok);
    // dvě nesouvisející věci se nevylučují
    const other = m.statements.find((s) => s.suspectId !== lie.a.suspectId)!;
    assert.ok(!checkLink(m, sa, `s:${other.id}`, "contradicts", linkMessages).ok);
    const ev = m.evidence.find((e) => e.proves?.some((p) => p.suspect === m.solution.culpritId))!;
    const ev2 = m.evidence.filter((e) => e.proves?.some((p) => p.suspect === m.solution.culpritId))[1];
    assert.ok(checkLink(m, `e:${ev.id}`, `e:${ev2.id}`, "supports", linkMessages).ok);
  });

  test(`${m.id}: umístění důkazu na tabuli kontroluje osobu i oporu`, () => {
    const ev = m.evidence.find((e) => e.proves?.some((p) => p.suspect === m.solution.culpritId))!;
    const pr = ev.proves!.find((p) => p.suspect === m.solution.culpritId)!;
    assert.ok(checkPlacement(m, `e:${ev.id}`, `suspect:${m.solution.culpritId}`, placementMessages, pillarName).ok);
    assert.ok(checkPlacement(m, `e:${ev.id}`, `pillar:${pr.pillar}`, placementMessages, pillarName).ok);
    const innocent = m.suspects.find((s) => s.id !== m.solution.culpritId && !ev.proves?.some((p) => p.suspect === s.id))!;
    assert.ok(!checkPlacement(m, `e:${ev.id}`, `suspect:${innocent.id}`, placementMessages, pillarName).ok);
  });
}

test("překrytí výpovědí: konflikt jen u téže osoby na jiném místě ve stejný čas", () => {
  const base = { suspectId: "a", text: "", source: "", verified: false };
  const x = { ...base, id: "x", placeId: "p1", from: 600, to: 620 };
  assert.equal(conflictBetween(x, { ...base, id: "y", placeId: "p2", from: 610, to: 630 })?.kind, "dispute");
  assert.equal(conflictBetween(x, { ...base, id: "y", placeId: "p2", from: 620, to: 630 }), null);
  assert.equal(conflictBetween(x, { ...base, id: "y", placeId: "p1", from: 610, to: 630 }), null);
  assert.equal(conflictBetween(x, { ...base, id: "y", suspectId: "b", placeId: "p2", from: 610, to: 630 }), null);
  assert.equal(conflictBetween(x, { ...base, id: "y", placeId: "p2", from: 610, to: 630, verified: true })?.kind, "lie");
});

test("validátor odhalí rozbitý případ: dva podložení podezřelí", () => {
  const m = structuredClone(MYSTERIES[0]);
  m.evidence.push({ id: "e_x", title: "x", text: "x", proves: [{ suspect: "ondra", pillar: "means" }, { suspect: "ondra", pillar: "opportunity" }] });
  m.evidence = m.evidence.map((e) => (e.clears ? { ...e, clears: e.clears.filter((c) => c !== "ondra") } : e));
  m.places[0].spots.push({ id: "x", label: "x", note: "x", evidenceId: "e_x" });
  const problems = validateMystery(m);
  assert.ok(problems.some((p) => p.includes("plně podložených řešení je 2")), problems.join("; "));
});
