import assert from "node:assert/strict";
import { test } from "node:test";
import { locales } from "../../i18n/config.ts";
import { journalCopy, reflect } from "../../i18n/escape-journal.ts";
import { foundNotes, freshJournal, journalPlaces, pinnedEvidence, recordVisit, referenceNotes, writeDigit } from "./journal.ts";
import { ROOM_PUZZLES } from "./mechanisms.ts";
import { getEscape, ROOMS } from "./rewards.ts";
import type { Room } from "./types.ts";

function everyRoom(check: (room: Room) => void) {
  for (const id of Object.keys(ROOMS)) {
    for (const locale of locales) {
      const game = getEscape(id, locale);
      assert.ok(game);
      for (const room of game.rooms) check(room);
    }
  }
}

test("journal: nothing is collected by opening a room or seeing a locked place", () => {
  everyRoom((room) => {
    const fresh = freshJournal();
    assert.deepEqual(foundNotes(room, []), []);
    const places = journalPlaces(room, fresh);
    assert.equal(places.length, room.hotspots.length);
    assert.ok(places.every((p) => !p.visit && !p.text && !p.method));
    for (const h of room.hotspots) {
      assert.equal(pinnedEvidence({ ...fresh, pinned: h.id }, places, []), undefined);
      if (h.kind === "examine") continue;
      const seen = journalPlaces(room, recordVisit(fresh, h.id, "blocked"));
      const here = seen.find((p) => p.id === h.id);
      assert.equal(here?.text, h.lockedMessage);
      assert.equal(here?.method, null);
      assert.ok(seen.every((p) => p.id === h.id || !p.text));
    }
  });
});

test("journal: the strategy matches the live board without reading answer, hint or unearned reward data", () => {
  const keys = new Set<string>();
  everyRoom((room) => {
    const guarded = { ...room, puzzles: room.puzzles.map((p) => new Proxy(p, {
      get(target, key, receiver) {
        if (key !== "id" && key !== "type") assert.fail("Unnecessary read: " + String(key));
        return Reflect.get(target, key, receiver);
      },
    })) };
    for (const h of room.hotspots) {
      if (h.kind !== "puzzle") continue;
      const started = recordVisit(freshJournal(), h.id, "entered");
      const here = journalPlaces(guarded, started).find((p) => p.id === h.id);
      assert.ok(here?.method);
      assert.equal(here.text, "");
      const puzzle = room.puzzles.find((p) => p.id === h.puzzleId);
      assert.ok(puzzle);
      const board = ROOM_PUZZLES[room.id];
      assert.equal(here.method, board?.device === puzzle.id ? board.mechanism.kind : puzzle.type);
      keys.add(here.method);
      const earned = journalPlaces(room, recordVisit(started, h.id, "done"));
      assert.equal(earned.find((p) => p.id === h.id)?.text, puzzle.rewardMessage);
    }
  });
  assert.deepEqual([...keys].sort(), Object.keys(reflect).sort());
  for (const copy of Object.values({ ...journalCopy, ...reflect })) {
    for (const locale of locales) assert.ok(copy[locale].trim());
  }
});

test("journal: a pin follows a finding, not the next thing discovered there", () => {
  everyRoom((room) => {
    const h = room.hotspots.find((p) => p.kind === "examine");
    assert.ok(h);
    const book = { ...recordVisit(freshJournal(), h.id, "done"), pinned: h.id };
    assert.deepEqual(pinnedEvidence(book, journalPlaces(room, book), []), { label: h.label, text: h.message });
    const locked = { ...recordVisit(book, "door", "blocked"), pinned: "door" };
    assert.equal(recordVisit(locked, "door", "entered").pinned, null);
  });
});

test("journal: only earned paper, in clue order; personal digits are not lock submissions", () => {
  everyRoom((room) => {
    const papers = room.items.filter((item) => item.note);
    const earned = foundNotes(room, papers.map((p) => p.id).slice(1).reverse());
    assert.deepEqual(earned.map((p) => p.id), papers.slice(1).map((p) => p.id));
    const book = freshJournal();
    const id = earned[0].id;
    assert.equal(writeDigit(book, earned, papers[0].id, "9"), book);
    for (const invalid of ["%", "12", "-1"]) assert.equal(writeDigit(book, earned, id, invalid), book);
    const guess = { ...writeDigit(book, earned, id, "0"), pinned: id };
    assert.deepEqual(book.digits, {});
    assert.deepEqual(pinnedEvidence(guess, [], earned), { label: earned[0].name, text: earned[0].note });
    assert.equal(referenceNotes(earned, guess, "Mine")[0].note, earned[0].note + " · Mine: 0");
    assert.deepEqual(referenceNotes(earned, writeDigit(guess, earned, id, ""), "Mine"), earned);
    assert.deepEqual(referenceNotes([], guess, "Mine"), []);
    assert.equal(pinnedEvidence(guess, [], []), undefined);
    assert.deepEqual(referenceNotes(earned, freshJournal(), "Mine"), earned);
  });
});
