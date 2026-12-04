import assert from "node:assert/strict";
import test from "node:test";
import { COURSE_TEST_BANK_SIZE, MAX_ROUNDS, QUESTIONS_PER_TEST, rememberRound, rotationOrder, seenCount, type SeenRounds } from "./game-rotation.ts";

const q = (...ids: string[]) => ids.map((id) => ({ id }));

test("zapamatuje odehrané kolo a zahodí prázdné", () => {
  assert.deepEqual(rememberRound([], ["a", "b"]), [["a", "b"]]);
  assert.deepEqual(rememberRound([], []), []);
  assert.deepEqual(rememberRound([["x"]], ["a", "a", " ", "b"]), [["x"], ["a", "b"]]);
});

test("pamatuje si nejvýš MAX_ROUNDS kol", () => {
  let rounds: string[][] = [];
  for (let i = 0; i < MAX_ROUNDS + 3; i++) rounds = rememberRound(rounds, [`q${i}`]);
  assert.equal(rounds.length, MAX_ROUNDS);
  assert.equal(rounds[rounds.length - 1][0], `q${MAX_ROUNDS + 2}`);
});

test("nové kolo dostane nejdřív otázky, které ještě nepadly", () => {
  const all = q("a", "b", "c", "d");
  const order = rotationOrder(all, [["a"], ["b"]]);
  assert.deepEqual(order.map((r) => r.id), ["c", "d", "a", "b"]);
});

test("z viděných se berou nejdřív ty nejdéle neviděné", () => {
  const all = q("a", "b", "c");
  // „a“ padla ve starším kole, „c“ v novějším → dřív se vrátí „a“
  const order = rotationOrder(all, [["a"], ["c"]]);
  assert.deepEqual(order.map((r) => r.id), ["b", "a", "c"]);
});

test("když se banka vyčerpá, otázky se vrací od nejstarší", () => {
  const all = q("a", "b");
  const order = rotationOrder(all, [["a"], ["b"]]);
  assert.deepEqual(order.map((r) => r.id), ["a", "b"]);
});

test("počet viděných otázek se počítá bez duplicit", () => {
  assert.equal(seenCount([["a", "b"], ["b", "c"]]), 3);
  assert.equal(seenCount([]), 0);
});

test("rotace nemění sadu otázek, jen pořadí", () => {
  const all = q("a", "b", "c", "d", "e");
  const order = rotationOrder(all, [["b", "d"]]);
  assert.equal(order.length, all.length);
  assert.deepEqual(new Set(order.map((r) => r.id)), new Set(["a", "b", "c", "d", "e"]));
});

test("otázka se neopakuje před průchodem 48 otázkami ani na hranici kola", () => {
  const bank = q(...Array.from({ length: COURSE_TEST_BANK_SIZE }, (_, i) => String(i)));
  const reversed = [...bank].reverse();
  const played: string[] = [];
  let rounds: SeenRounds = [];
  const attempts = Math.ceil(3 * COURSE_TEST_BANK_SIZE / QUESTIONS_PER_TEST);
  for (let i = 0; i < attempts; i++) {
    const candidates = i % 2 === 0 ? bank : reversed;
    const next = rotationOrder(candidates, rounds).slice(0, QUESTIONS_PER_TEST).map((question) => question.id);
    played.push(...next);
    rounds = rememberRound(rounds, next);
  }
  for (let i = 0; i + COURSE_TEST_BANK_SIZE <= played.length; i++) {
    assert.equal(new Set(played.slice(i, i + COURSE_TEST_BANK_SIZE)).size, COURSE_TEST_BANK_SIZE);
  }
});
