import { test } from "node:test";
import assert from "node:assert/strict";
import { rankChanges } from "./leaderboard-snapshot";

test("only previously ranked players have movement", () => {
  assert.deepEqual({ ...rankChanges(["a", "b", "c"], ["b", "d", "a"]) }, { b: 1, a: -2 });
  assert.deepEqual({ ...rankChanges([], ["a"]) }, {});
  assert.deepEqual({ ...rankChanges(["a", "b"], ["a", "b"]) }, {});
});
