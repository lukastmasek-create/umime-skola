import test from "node:test";
import assert from "node:assert/strict";
import { deferInitialRead } from "./defer-initial-read.ts";

test("only the surviving mount starts its initial read", async () => {
  const reads: string[] = [];
  const cancel = deferInitialRead(() => reads.push("superseded"));
  cancel();
  deferInitialRead(() => reads.push("current"));
  assert.deepEqual(reads, []);
  await Promise.resolve();
  assert.deepEqual(reads, ["current"]);
});
