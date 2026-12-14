import assert from "node:assert/strict";
import { test } from "node:test";
import { locales, type Locale } from "../../i18n/config.ts";
import { getEscape } from "./rewards.ts";
import type { Puzzle, Room } from "./types.ts";

// Independent expectations: don't derive the answers from the same translation
// that supplies the options. The first room has all eight native editions.
const astronomy: Record<Locale, [string, string, string, string]> = {
  cs: ["Jupiter", "Saturn", "Nejvýraznější prstence", "Slabé"],
  en: ["Jupiter", "Saturn", "Most prominent rings", "Faint"],
  de: ["Jupiter", "Saturn", "Auffälligste Ringe", "Schwach"],
  ru: ["Юпитер", "Сатурн", "Самые заметные кольца", "Тусклые"],
  uk: ["Юпітер", "Сатурн", "Найпомітніші кільця", "Тьмяні"],
  ja: ["木星", "土星", "最も目立つ環", "かすか"],
  es: ["Júpiter", "Saturno", "Los anillos más llamativos", "Tenues"],
  fr: ["Jupiter", "Saturne", "Les anneaux les plus visibles", "Discrets"],
};

function task<T extends Puzzle["type"]>(room: Room, id: string, type: T) {
  const found = room.puzzles.find((p): p is Extract<Puzzle, { type: T }> => p.id === id && p.type === type);
  assert.ok(found, `${room.id} / ${id} must be a ${type}`);
  return found;
}

for (const locale of locales) {
  test(`observatory/${locale}: telescope needs both clues and only earned references`, () => {
    const [room] = getEscape("observatory", locale)!.rooms;
    const [jupiter, saturn, rings, faint] = astronomy[locale];
    const lenses = task(room, "b", "match");
    const table = task(room, "c", "order");
    const scope = task(room, "e", "choice");
    assert.equal(new Map(lenses.pairs).get(saturn), rings);
    assert.deepEqual(scope.evidenceIds, ["note2", "note3"]);
    for (const [source, id] of [[lenses, "note2"], [table, "note3"]] as const) {
      assert.ok(source.rewardItems?.includes(id));
      assert.ok(room.items.find((i) => i.id === id)?.note?.includes(jupiter));
    }
    const ringOnly = scope.options.filter((s) => s.startsWith(faint));
    const orbitOnly = scope.options.filter((s) => s.includes("12"));
    assert.equal(ringOnly.length, 2);
    assert.equal(orbitOnly.length, 2);
    assert.deepEqual(ringOnly.filter((s) => orbitOnly.includes(s)), [scope.options[scope.correct]]);
    assert.ok(scope.rewardMessage.includes(saturn) && scope.rewardMessage.includes(jupiter));
    assert.deepEqual(room.puzzles.filter((p) => p.evidenceIds).map((p) => p.id), ["e"]);
  });

  test(`observatory/${locale}: the globe, orbital periods and door code agree`, () => {
    const run = getEscape("observatory", locale)!;
    const [room, inner] = run.rooms;
    const globe = room.hotspots.find((h) => h.kind === "examine");
    assert.ok(globe?.kind === "examine");
    const table = task(room, "c", "order");
    assert.deepEqual(table.items.map((s) => Number(s.match(/\d+/)?.[0])), [88, 225, 1, 687, 12]);
    const planets = table.items.map((s) => s.split(" · ")[0]);
    assert.equal(planets[4], astronomy[locale][0]);
    let last = -1;
    for (const name of planets) {
      const index = globe.message.indexOf(name);
      assert.ok(index > last, name);
      last = index;
    }
    assert.ok(table.hints[0].includes("365"));
    assert.ok(room.items.find((i) => i.id === "note3")?.note?.includes("12"));
    assert.deepEqual(task(room, "door", "code").answers, ["8145"]);
    assert.deepEqual(task(inner, "door", "code").answers, ["326"]);
    assert.equal(run.timeLimitSeconds, (20 + 12) * 60);
  });
}
