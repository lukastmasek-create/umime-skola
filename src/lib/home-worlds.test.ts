import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ROOMS } from "@/lib/escape/rewards";
import { ESCAPE_ROOM_COUNT, IDLE_WORLDS, INTERACTIVE_WORLD_COUNT } from "@/lib/home-worlds";

test("počet světů odpovídá únikovkám a stálým hrám", () => {
  assert.equal(Object.keys(ROOMS).length, ESCAPE_ROOM_COUNT);
  for (const world of IDLE_WORLDS) assert.ok(existsSync(`src/app/[locale]/stale-hry/${world}`), world);
  assert.equal(INTERACTIVE_WORLD_COUNT, IDLE_WORLDS.length + ESCAPE_ROOM_COUNT);
});
