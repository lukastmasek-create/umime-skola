import test from "node:test";
import assert from "node:assert/strict";
import { FEATURE_IDS } from "./features.ts";
import { STORY_CAMPAIGNS } from "./campaigns.ts";
import { FORMULAS } from "./formulas.ts";
import { RAID_BOSSES, raidQuestion } from "./raids.ts";

test("catalog contains all 21 distinct, route-safe feature ids", () => {
  assert.equal(FEATURE_IDS.length, 21);
  assert.equal(new Set(FEATURE_IDS).size, 21);
  for (const id of FEATURE_IDS) assert.match(id, /^[a-z0-9-]+$/);
});

test("the six story campaigns have playable chapters, bounded puzzles and endings", () => {
  assert.equal(STORY_CAMPAIGNS.length, 6);
  assert.equal(new Set(STORY_CAMPAIGNS.map((campaign) => campaign.id)).size, 6);
  for (const campaign of STORY_CAMPAIGNS) {
    assert.equal(campaign.chapters.length, 3, campaign.id);
    assert.ok(Object.keys(campaign.endings).length >= 2, campaign.id);
    for (const chapter of campaign.chapters) {
      assert.ok(chapter.puzzle.options.length >= 2, `${campaign.id}/${chapter.id}`);
      assert.ok(chapter.puzzle.correct >= 0 && chapter.puzzle.correct < chapter.puzzle.options.length, `${campaign.id}/${chapter.id}`);
      assert.ok(chapter.choices.length >= 2, `${campaign.id}/${chapter.id}`);
    }
  }
});

test("formula defaults produce finite answers and definitions include source notes", () => {
  assert.equal(FORMULAS.length, 16);
  for (const formula of FORMULAS) {
    const values = Object.fromEntries(formula.variables.map((variable) => [variable.symbol, variable.defaultValue]));
    const result = formula.calculate(values);
    assert.equal(typeof result, "number", formula.id);
    assert.ok(Number.isFinite(result), formula.id);
    assert.ok(formula.source.url.startsWith("https://"), formula.id);
  }
});

test("formula inverse solvers recover their supported variables", () => {
  const cases: Array<{ id: string; resultKey: string; target: string; base: Record<string, number>; expected: number }> = [
    { id: "obdelnik", resultKey: "S", target: "a", base: { b: 3 }, expected: 5 },
    { id: "trojuhelnik", resultKey: "S", target: "a", base: { h: 6 }, expected: 10 },
    { id: "pythagoras", resultKey: "c", target: "a", base: { b: 4 }, expected: 3 },
    { id: "kruh", resultKey: "o", target: "r", base: {}, expected: 4 },
    { id: "procenta", resultKey: "cast", target: "zaklad", base: { p: 15 }, expected: 240 },
    { id: "rychlost", resultKey: "v", target: "s", base: { t: 30 }, expected: 150 },
    { id: "hustota", resultKey: "rho", target: "V", base: { m: 2.7 }, expected: 0.001 },
    { id: "newton", resultKey: "F", target: "m", base: { a: 2 }, expected: 4 },
    { id: "tihova", resultKey: "F", target: "m", base: { g: 9.81 }, expected: 10 },
    { id: "ohm", resultKey: "U", target: "R", base: { I: 2 }, expected: 6 },
    { id: "vykon", resultKey: "P", target: "U", base: { I: 1.5 }, expected: 12 },
    { id: "energie", resultKey: "E", target: "m", base: { v: 3 }, expected: 2 },
    { id: "serie", resultKey: "R", target: "R1", base: { R2: 20 }, expected: 10 },
    { id: "mnozstvi", resultKey: "n", target: "m", base: { M: 18 }, expected: 18 },
    { id: "koncentrace", resultKey: "c", target: "n", base: { V: 2 }, expected: 0.5 },
    { id: "slozene-uroceni", resultKey: "A", target: "P", base: { r: 4, n: 5 }, expected: 10_000 },
  ];
  for (const item of cases) {
    const formula = FORMULAS.find((entry) => entry.id === item.id);
    assert.ok(formula, item.id);
    const input = { ...item.base, [item.resultKey]: formula.calculate(Object.fromEntries(formula.variables.map((variable) => [variable.symbol, variable.defaultValue])))! };
    if (item.id === "obdelnik") input.S = 15;
    if (item.id === "trojuhelnik") input.S = 30;
    if (item.id === "pythagoras") input.c = 5;
    if (item.id === "kruh") input.o = 2 * Math.PI * item.expected;
    if (item.id === "procenta") input.cast = 36;
    if (item.id === "rychlost") input.v = 5;
    if (item.id === "hustota") input.rho = 2_700;
    if (item.id === "newton") input.F = 8;
    if (item.id === "tihova") input.F = 98.1;
    if (item.id === "ohm") input.U = 12;
    if (item.id === "vykon") input.P = 18;
    if (item.id === "energie") input.E = 9;
    if (item.id === "serie") input.R = 30;
    if (item.id === "mnozstvi") input.n = 1;
    if (item.id === "koncentrace") input.c = 0.25;
    if (item.id === "slozene-uroceni") input.A = 12_166.529;
    const solved = formula.solve(input, item.target);
    assert.ok(solved !== null && Number.isFinite(solved), `${item.id} should have a finite inverse`);
    assert.ok(Math.abs(solved - item.expected) < Math.max(0.01, Math.abs(item.expected) * 0.001), `${item.id}: ${solved} != ${item.expected}`);
  }
});

test("raid answers are server-side, fully phased and bounded", () => {
  assert.equal(RAID_BOSSES.length, 7);
  for (const boss of RAID_BOSSES) {
    assert.equal(boss.phases.length, 3, boss.id);
    boss.phases.forEach((_, phaseIndex) => {
      for (const difficulty of ["easy", "normal", "hard"] as const) {
        const question = raidQuestion(boss, phaseIndex, difficulty);
        assert.ok(question, `${boss.id}/${phaseIndex}/${difficulty}`);
        assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length);
        assert.ok(question.options.length >= 2);
      }
    });
  }
});
