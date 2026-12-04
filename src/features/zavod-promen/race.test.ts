import test from "node:test";
import assert from "node:assert/strict";
import {
  buildTrack, FORM_IDS, formatTime, laneIndexAt, laneX, makeRng, nextChange, rankRacers, SPEED, TERRAIN_FORM, TERRAINS, terrainAt, terrainOrder,
} from "./track";
import { additionQuestion, FACTS, makeDeck, multiplicationQuestion, SUBJECTS, speedQuestion, type Question } from "./questions";

const valid = (q: Question) => {
  assert.equal(q.options.length, 3);
  assert.equal(new Set(q.options).size, 3, `duplicitní odpovědi: ${q.prompt} ${q.options.join(" | ")}`);
  assert.ok([0, 1, 2].includes(q.correct));
  assert.ok(q.prompt.length > 0 && q.explain.length > 0);
};

test("správný tvar je na svém terénu nejrychlejší", () => {
  for (const terrain of TERRAINS) {
    const best = TERRAIN_FORM[terrain];
    for (const form of FORM_IDS) if (form !== best) assert.ok(SPEED[best][terrain] > SPEED[form][terrain], `${form} na ${terrain}`);
  }
});

test("trať začíná cestou, každý terén aspoň dvakrát a nikdy dvakrát po sobě", () => {
  for (let seed = 1; seed < 200; seed++) {
    const order = terrainOrder(10, makeRng(seed));
    assert.equal(order.length, 10);
    assert.equal(order[0], "path");
    for (let i = 1; i < order.length; i++) assert.notEqual(order[i], order[i - 1]);
    for (const t of TERRAINS) assert.ok(order.filter((o) => o === t).length >= 2, `${t} v ${order.join(",")}`);
    const track = buildTrack(order);
    assert.equal(track.gates.length, order.length);
    for (const gate of track.gates) assert.ok(gate.at > 0 && gate.at < track.length);
    assert.equal(terrainAt(track, 0), "path");
    assert.equal(nextChange(track, 0)?.at, track.segments[1].start);
    assert.equal(nextChange(track, track.length - 1), null);
  }
});

test("pruhy a čas", () => {
  for (const i of [0, 1, 2]) assert.equal(laneIndexAt(laneX(i)), i);
  assert.equal(laneIndexAt(-99), 0);
  assert.equal(laneIndexAt(99), 2);
  assert.equal(formatTime(83.47), "1:23,4");
  const ranked = rankRacers([
    { id: "a", d: 500, finished: null },
    { id: "b", d: 900, finished: 80 },
    { id: "c", d: 900, finished: 75 },
    { id: "d", d: 700, finished: null },
  ]);
  assert.deepEqual(ranked.map((r) => r.id), ["c", "b", "d", "a"]);
});

test("generované otázky počítají správně", () => {
  const rng = makeRng(7);
  for (let i = 0; i < 400; i++) {
    const add = additionQuestion(rng);
    valid(add);
    const [, a, op, b] = add.prompt.match(/^(\d+) ([+−]) (\d+)/) ?? [];
    const expected = op === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
    assert.equal(add.options[add.correct], String(expected));
    assert.ok(expected >= 0 && expected <= 100);

    const mul = multiplicationQuestion(rng);
    valid(mul);
    const [, x, sign, y] = mul.prompt.match(/^(\d+) ([·:]) (\d+)/) ?? [];
    const result = sign === "·" ? Number(x) * Number(y) : Number(x) / Number(y);
    assert.ok(Number.isInteger(result));
    assert.equal(mul.options[mul.correct], String(result));

    valid(speedQuestion(rng));
  }
});

test("znalostní otázky mají tři různé odpovědi a balíčky se neopakují", () => {
  for (const fact of FACTS) assert.equal(new Set([fact.answer, ...fact.wrong]).size, 3, fact.prompt);
  for (const subject of SUBJECTS) {
    const deck = makeDeck(subject.id, 10, 42);
    assert.equal(deck.length, 10);
    deck.forEach(valid);
    assert.equal(new Set(deck.map((q) => q.prompt)).size, 10, subject.id);
  }
});
