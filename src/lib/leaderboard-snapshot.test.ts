import { test } from "node:test";
import assert from "node:assert/strict";
import { arenaSceneKey, rankChanges } from "./leaderboard-snapshot";

test("only previously ranked players have movement", () => {
  assert.deepEqual({ ...rankChanges(["a", "b", "c"], ["b", "d", "a"]) }, { b: 1, a: -2 });
  assert.deepEqual({ ...rankChanges([], ["a"]) }, {});
  assert.deepEqual({ ...rankChanges(["a", "b"], ["a", "b"]) }, {});
});
test("score changes do not force a renderer rebuild but order and appearance do", () => {
  const a = { id: "a", avatar: "cat", value: "10" };
  const b = { id: "b", avatar: "robot", value: "5" };
  assert.equal(arenaSceneKey([a, b]), arenaSceneKey([{ ...a, value: "20" }, b]));
  assert.notEqual(arenaSceneKey([a, b]), arenaSceneKey([b, a]));
  assert.notEqual(arenaSceneKey([a, b]), arenaSceneKey([{ ...a, avatar: "fox" }, b]));
  assert.notEqual(arenaSceneKey([a, b]), arenaSceneKey([{ ...a, kind: "emblem" }, b]));
});
