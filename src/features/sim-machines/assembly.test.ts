import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFECTS, MACHINES, defectsFor, installable, isComplete, partIds, requirementsOf, tryInstall, validOrder, type MachineId } from "./assembly.ts";

const IDS = Object.keys(MACHINES) as MachineId[];

test("tabulky sestavení jsou konzistentní: požadavky existují, bez cyklů, dají se sestavit", () => {
  for (const m of IDS) {
    const ids = new Set(partIds(m));
    assert.equal(ids.size, MACHINES[m].parts.length, `${m}: duplicitní id`);
    for (const p of MACHINES[m].parts) for (const r of p.requires) assert.ok(ids.has(r), `${m}/${p.id} požaduje neznámé ${r}`);
    // postupné montování libovolné dostupné součásti musí vést k úplnému sestavení
    const done = new Set<string>();
    while (!isComplete(m, done)) {
      const next = installable(m, done);
      assert.ok(next.length > 0, `${m}: zablokováno (cyklus?)`);
      done.add(next[0]);
    }
  }
});

test("pořadí montáže se vynucuje", () => {
  const empty = new Set<string>();
  const r = tryInstall("engine", empty, "piston");
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.equal(r.reason, "order");
    assert.deepEqual(r.missing, ["rod"]);
  }
  assert.equal(tryInstall("engine", empty, "block").ok, true);
  assert.equal(tryInstall("engine", new Set(["block"]), "block").ok, false);
  assert.equal(tryInstall("engine", empty, "nic").ok, false);
  assert.deepEqual(requirementsOf("engine", "head"), ["piston"]);
  // hlava nejde před píst, vačka před ventily, řemen před vačku
  const afterBlock = new Set(["block", "crank", "rod"]);
  assert.equal(tryInstall("engine", afterBlock, "head").ok, false);
  assert.equal(tryInstall("engine", new Set(["block", "crank", "rod", "piston", "head"]), "camshaft").ok, false);
  assert.equal(tryInstall("engine", new Set(["block", "crank", "rod", "piston", "head", "intakeValve", "exhaustValve"]), "belt").ok, false);
  assert.equal(tryInstall("gearbox", new Set(["housing"]), "selector").ok, false);
  assert.equal(tryInstall("bicycle", new Set(["frame", "crank", "chainring", "rearWheel", "cassette"]), "chain").ok, false);
  assert.equal(tryInstall("bicycle", new Set(["frame", "crank", "chainring", "rearWheel", "cassette", "derailleur"]), "chain").ok, true);
  assert.ok(validOrder("engine", ["block", "crank", "flywheel", "rod", "piston", "head", "intakeValve", "exhaustValve", "sparkplug", "camshaft", "belt"]));
  assert.ok(!validOrder("engine", ["block", "piston"]));
});

test("závady: odpověď je existující součást a model bez ní zůstává smysluplný", () => {
  for (const d of DEFECTS) {
    assert.ok(partIds(d.machine).includes(d.part), d.id);
    for (const a of d.absent) assert.ok(partIds(d.machine).includes(a), `${d.id}: ${a}`);
    if (d.kind === "missing") assert.ok(d.absent.includes(d.part), d.id);
  }
  for (const m of IDS) assert.ok(defectsFor(m).length >= 2, m);
});
