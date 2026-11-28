import assert from "node:assert/strict";
import test from "node:test";
import { pickGameQuestions, MIN_FOR_GAME } from "./game-pick.ts";
import { rememberRound, type SeenRounds } from "./game-rotation.ts";

// Kurz po doplnění: 12 otázek na každou obtížnost.
const course = Array.from({ length: 60 }, (_, i) => ({
  id: `q${i}`,
  prompt: `otázka ${i}`,
  options: ["a", "b", "c", "d"],
  correctIndex: 0,
  explanation: "",
  difficulty: Math.floor(i / 12) + 1,
}));

const playRounds = (rounds: number) => {
  let seen: SeenRounds = [];
  const played: string[][] = [];
  for (let i = 0; i < rounds; i++) {
    const seenIds = new Set(seen.flat());
    const fresh = new Set(course.filter((q) => !seenIds.has(q.id)).map((q) => q.id));
    const ids = pickGameQuestions(course, 3, MIN_FOR_GAME, fresh).map((q) => q.id);
    played.push(ids);
    seen = rememberRound(seen, ids);
  }
  return played;
};

test("dokud je z čeho brát, kola se neopakují", () => {
  const played = playRounds(3);
  for (let a = 0; a < played.length; a++) {
    for (let b = a + 1; b < played.length; b++) {
      const overlap = played[a].filter((id) => played[b].includes(id));
      assert.deepEqual(overlap, [], `kola ${a + 1} a ${b + 1} se překrývají`);
    }
  }
});

test("kolo má vždy plnou délku a nikdy se v něm neopakuje otázka", () => {
  for (const ids of playRounds(6)) {
    assert.equal(ids.length, MIN_FOR_GAME);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("po vyčerpání banky se pokračuje dál a hra nespadne", () => {
  const played = playRounds(8); // 8 × 12 = 96 > 60 otázek v kurzu
  for (const ids of played) assert.equal(ids.length, MIN_FOR_GAME);
});

test("rotace respektuje zvolenou obtížnost, dokud je z čeho brát", () => {
  const first = playRounds(1)[0];
  const own = course.filter((q) => q.difficulty === 3).map((q) => q.id);
  assert.deepEqual([...new Set(first)].sort(), [...own].sort());
});

test("bez rotace (host) funguje výběr jako dřív", () => {
  const ids = pickGameQuestions(course, 3, MIN_FOR_GAME).map((q) => q.id);
  assert.equal(ids.length, MIN_FOR_GAME);
  assert.equal(new Set(ids).size, ids.length);
});
