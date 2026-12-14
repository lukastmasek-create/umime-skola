import assert from "node:assert/strict";
import test from "node:test";
import { recordMove, redoMove, startTrial, undoMove } from "./puzzle-trial";
import { flipLights, swapTiles } from "./mechanisms";

test("undo restores the original shuffled board, not the answer; branching drops redo", () => {
  const shuffled = [2, 0, 3, 1];
  const initial = startTrial(shuffled);
  const first = recordMove(initial, swapTiles(shuffled, 1, 2));
  const undone = undoMove(first);
  assert.deepEqual(undone.value, [2, 0, 3, 1]);
  assert.deepEqual(redoMove(undone), first);
  const branch = recordMove(undone, swapTiles(undone.value, 0, 3));
  assert.equal(redoMove(branch), branch);
  assert.deepEqual(startTrial(shuffled), initial);
});

test("one undo returns both ends of a reassigned wire", () => {
  const original = startTrial<Record<number, number>>({ 1: 0, 2: 1 });
  const displaced = recordMove(original, { 1: 1 });
  assert.deepEqual(undoMove(displaced).value, original.value);
  assert.deepEqual(redoMove(undoMove(displaced)), displaced);
});

test("the switchboard undo stack stays bounded during long experiments", () => {
  let trial = startTrial(Array<boolean>(9).fill(false));
  for (let i = 0; i < 100; i++) trial = recordMove(trial, flipLights(trial.value, i % 9));
  assert.equal(trial.past.length, 48);
  const end = trial;
  while (trial.past.length) trial = undoMove(trial);
  assert.equal(undoMove(trial), trial);
  while (trial.future.length) trial = redoMove(trial);
  assert.deepEqual(trial, end);
});
