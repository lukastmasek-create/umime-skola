import assert from "node:assert/strict";
import test from "node:test";
import { pickGameQuestions, MIN_FOR_GAME, type GameRow } from "./game-pick.ts";

const row = (id: string, difficulty: number): GameRow => ({
  id,
  prompt: `otázka ${id}`,
  options: ["a", "b", "c", "d"],
  correctIndex: 0,
  explanation: "vysvětlení",
  difficulty,
});

test("otázky ze zvolené obtížnosti jdou do kola první", () => {
  const rows = [1, 2, 3, 4, 5].flatMap((d) => Array.from({ length: 10 }, (_, i) => row(`${d}-${i}`, d)));
  const picked = pickGameQuestions(rows, 3, 20);
  assert.equal(picked.length, 20);
  // prvních 10 musí být z úrovně 3, zbytek se doplní (na 20 se nedostane)
  assert.ok(picked.slice(0, 10).every((q) => q.difficulty === 3));
});

test("když je zvolené obtížnosti dost, nic cizího se nepřidá", () => {
  const rows = [1, 3].flatMap((d) => Array.from({ length: 30 }, (_, i) => row(`${d}-${i}`, d)));
  const picked = pickGameQuestions(rows, 3, 20);
  assert.equal(picked.length, 20);
  assert.ok(picked.every((q) => q.difficulty === 3));
});

test("málo otázek ve zvolené obtížnosti se doplní sousedními", () => {
  // kurz, kde má každá úroveň jen jednu otázku – dřív z toho byly 3 otázky do kola
  const rows = [1, 2, 3, 4, 5].map((d) => row(`q${d}`, d));
  const picked = pickGameQuestions(rows, 3, 20);
  assert.equal(picked.length, rows.length);
  assert.ok(picked.length >= 5);
});

test("hra má vždy aspoň MIN_FOR_GAME otázek, když je jich v kurzu dost", () => {
  const rows = Array.from({ length: 30 }, (_, i) => row(`q${i}`, 1 + (i % 5)));
  const picked = pickGameQuestions(rows, 1, 6);
  assert.ok(picked.length >= MIN_FOR_GAME);
});

test("nikdy nevrátí stejnou otázku dvakrát", () => {
  const rows = Array.from({ length: 8 }, (_, i) => row(`q${i}`, 2));
  const picked = pickGameQuestions(rows, 2, 20);
  assert.equal(new Set(picked.map((q) => q.id)).size, picked.length);
});

test("nearest-first: chybějící úroveň se bere z nejbližší obtížnosti", () => {
  const rows = [row("a", 1), row("b", 5), row("c", 4)];
  const picked = pickGameQuestions(rows, 5, 3);
  // první musí být zvolená úroveň, druhá nejbližší (4), až pak vzdálená (1)
  assert.equal(picked[0].id, "b");
  assert.equal(picked[1].id, "c");
  assert.equal(picked[2].id, "a");
  // a opakovaně to musí vyjít stejně
  for (let i = 0; i < 25; i++) {
    const again = pickGameQuestions(rows, 5, 3);
    assert.deepEqual(again.map((q) => q.difficulty), [5, 4, 1]);
  }
});

test("prázdný kurz vrátí prázdno", () => {
  assert.deepEqual(pickGameQuestions([], 3, 20), []);
});
