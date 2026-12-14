import assert from "node:assert/strict";
import { test } from "node:test";
import { planSchoolBus } from "./city-bus.ts";
import { CITY_SIZE, buildMany, computeCity, connectedRoads, moveItem, occupancy, startState, type Placed } from "./city.ts";

const starter: Placed[] = [
  ["cottage", 11, 13, 0],
  ["bus_stop", 12, 13, 0],
  ["bus_stop", 16, 13, 0],
  ["school", 17, 12, 0],
];

const avenue = () => startState(0).items;
const cutAt = (x: number) => avenue().filter(([, col]) => col !== x);

test("Linka 1: dva konce u stejné ulice, dostupné z počátečních mincí na úrovni 2", () => {
  const built = buildMany(startState(0), starter.map(([id, x, y, rot]) => ({ id, x, y, rot })), { level: 2, points: 0 });
  assert.equal(built.ok, true);
  if (!built.ok) return;
  assert.equal(built.placed, 4);
  assert.equal(built.state.coins, 1500 - 940);
  const old = structuredClone(built.state);
  const stats = computeCity(built.state, 0.1);
  assert.deepEqual(planSchoolBus(built.state.items), {
    status: "running", origin: { x: 12, y: 13 }, destination: { x: 16, y: 13 },
    path: [12, 13, 14, 15, 16].map((x) => ({ x, y: 14 })), homesServed: 1,
  });
  assert.deepEqual(built.state, old);
  assert.deepEqual(computeCity(built.state, 0.1), stats);
});

test("Linka 1: chybějící stavby a jedna společná zastávka se nikdy nepočítají jako hotová linka", () => {
  assert.equal(planSchoolBus(avenue()).status, "no-school");
  assert.equal(planSchoolBus([...avenue(), starter[3]]).status, "no-homes");
  const pair: Placed[] = [...avenue(), ["cottage", 11, 13, 0], ["school", 13, 12, 0]];
  assert.deepEqual(planSchoolBus(pair), { status: "need-stops", homesServed: 0, path: [] });
  assert.deepEqual(planSchoolBus([...pair, ["bus_stop", 12, 13, 0]]), {
    status: "need-stops", origin: { x: 12, y: 13 }, homesServed: 0, path: [],
  });
  // Zastávka u domu může být i dva kroky daleko, sdílená pak obsluhuje školu.
  const plan = planSchoolBus([...pair, ["bus_stop", 12, 13, 0], ["bus_stop", 9, 13, 0]]);
  assert.equal(plan.status, "running");
  assert.deepEqual(plan.origin, { x: 9, y: 13 });
  assert.deepEqual(plan.destination, { x: 12, y: 13 });
});

test("Linka 1: obě poloviny silnice vedou k okraji, ale spojení obnoví až oprava mezery", () => {
  const broken = [...cutAt(14), ...starter];
  const roads = connectedRoads(broken);
  assert.ok(roads.has(14 * CITY_SIZE + 12) && roads.has(14 * CITY_SIZE + 16));
  const plan = planSchoolBus(broken);
  assert.equal(plan.status, "disconnected");
  assert.equal(plan.homesServed, 0);
  assert.deepEqual(plan.path, []);
  assert.deepEqual(plan.gap, { x: 14, y: 14 });
  const fixed = planSchoolBus([...broken, ["road", 14, 14, 0]]);
  assert.deepEqual(fixed, planSchoolBus([...avenue(), ...starter]));
  assert.deepEqual(planSchoolBus([...broken, ["crossing", 14, 14, 0]]), fixed);
});

test("Linka 1: po bezplatném přesunu zastávky se změní dostupnost i začátek trasy", () => {
  const state = { ...startState(0), items: [...avenue(), ...starter] };
  const away = moveItem(state, { x: 12, y: 13 }, { x: 7, y: 13, rot: 0 });
  assert.ok(away.ok);
  const plan = planSchoolBus(away.state.items);
  assert.equal(plan.status, "need-stops");
  assert.equal(plan.origin, undefined);
  assert.deepEqual(plan.destination, { x: 16, y: 13 });
  const back = moveItem(away.state, { x: 7, y: 13 }, { x: 10, y: 13, rot: 0 });
  assert.ok(back.ok);
  assert.deepEqual(planSchoolBus(back.state.items).path[0], { x: 10, y: 14 });
});

test("Linka 1: otočená škola i řadový dům potřebují skutečný kontakt hrany se silnicí", () => {
  const route: Placed[] = [...avenue(), starter[1], starter[2]];
  const house: Placed = ["townhouse", 11, 12, 1];
  const school: Placed = ["school", 17, 11, 1];
  assert.equal(planSchoolBus([...route, house, school]).status, "running");
  const missedSchool = planSchoolBus([...route, house, ["school", 17, 11, 0]]);
  assert.equal(missedSchool.status, "disconnected");
  assert.deepEqual(missedSchool.gap, { x: 17, y: 13 });
  assert.equal(planSchoolBus([...route, ["townhouse", 11, 12, 0], school]).status, "disconnected");
});

test("Linka 1: zastávka v docházkové vzdálenosti bez silnice a izolovaný vnitřní okruh nestačí", () => {
  const inland: Placed[] = [...avenue(), starter[0], ["bus_stop", 11, 12, 0], starter[2], starter[3]];
  assert.equal(planSchoolBus(inland).status, "disconnected");
  assert.equal(planSchoolBus([...avenue().slice(1, -1), ...starter]).status, "disconnected");
});

test("Linka 1: vlakové koleje nelze projet ani přestavět nápovědou; objížďka vede jen po stranách", () => {
  const rail: Placed[] = [...cutAt(14), ...starter, ["rail", 14, 14, 0]];
  const halted = planSchoolBus(rail);
  assert.equal(halted.status, "disconnected");
  assert.ok(halted.gap);
  assert.ok(!occupancy(rail).has(halted.gap.y * CITY_SIZE + halted.gap.x));
  const around: Placed[] = [...rail, ["road", 13, 15, 0], ["road", 14, 15, 0], ["road", 15, 15, 0]];
  const { path } = planSchoolBus(around);
  assert.deepEqual(path, [
    { x: 12, y: 14 }, { x: 13, y: 14 }, { x: 13, y: 15 }, { x: 14, y: 15 },
    { x: 15, y: 15 }, { x: 15, y: 14 }, { x: 16, y: 14 },
  ]);
});

test("Linka 1: sousední indexy na protilehlých koncích dvou řádků spolu nesousedí", () => {
  const edge = CITY_SIZE - 1;
  const items: Placed[] = [
    ["road", edge, 12, 0], ["road", edge, 13, 0], ["cottage", edge - 1, 12, 0], ["bus_stop", edge - 1, 13, 0],
    ["road", 0, 14, 0], ["road", 0, 15, 0], ["bus_stop", 1, 14, 0], ["school", 1, 15, 0],
  ];
  assert.equal(planSchoolBus(items).status, "disconnected");
});

test("Linka 1: pokrytí má přednost, pak kratší linka; pořadí staveb nemění výsledek", () => {
  const district: Placed[] = [...starter, ["cottage", 3, 13, 0], ["bus_stop", 4, 13, 0], ["cottage", 5, 13, 0]];
  const items = [...avenue(), ...district];
  const plan = planSchoolBus(items);
  assert.equal(plan.homesServed, 2);
  assert.deepEqual(plan.origin, { x: 4, y: 13 });
  assert.deepEqual(planSchoolBus([...items].reverse()), plan);
  // Při přerušení ulice vybíráme stále fungující spoj, ne odříznutou čtvrť.
  const reachable = planSchoolBus([...cutAt(8), ...district]);
  assert.deepEqual(reachable.origin, { x: 12, y: 13 });
  assert.equal(reachable.homesServed, 1);
  const tied = planSchoolBus([...items, ["cottage", 13, 13, 0]]);
  assert.deepEqual(tied.origin, { x: 12, y: 13 });
});
