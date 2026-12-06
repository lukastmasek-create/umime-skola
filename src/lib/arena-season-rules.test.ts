import { test } from "node:test";
import assert from "node:assert/strict";
import { orderSeasonScores, parseSeasonDraft, seasonPhase } from "./arena-season-rules";
const date = (d: number) => new Date(Date.UTC(2027, 0, d));
const window = { published: true, finalizedAt: null, registrationOpensAt: date(1), registrationClosesAt: date(2), startsAt: date(3), endsAt: date(4) };
test("registration and scoring use half-open UTC windows", () => {
  assert.equal(seasonPhase(window, date(1).getTime()), "registration");
  assert.equal(seasonPhase(window, date(2).getTime()), "waiting");
  assert.equal(seasonPhase(window, date(3).getTime()), "active");
  assert.equal(seasonPhase(window, date(4).getTime()), "awaiting-finalization");
  assert.equal(seasonPhase({ ...window, finalizedAt: date(5) }, date(5).getTime()), "archived");
});
test("draft rejects invalid calendar dates, ordering, and excessive capacity", () => {
  const body = { slug: "winter-cup", title: "Winter cup", registrationOpensAt: date(1).toISOString(), registrationClosesAt: date(2).toISOString(), startsAt: date(3).toISOString(), endsAt: date(4).toISOString(), maxPlayers: 40 };
  assert.ok(parseSeasonDraft(body));
  assert.equal(parseSeasonDraft({ ...body, endsAt: "2027-02-31T00:00:00.000Z" }), null);
  assert.equal(parseSeasonDraft({ ...body, maxPlayers: 2001 }), null);
  assert.equal(parseSeasonDraft({ ...body, startsAt: body.registrationOpensAt }), null);
});
test("ties use join timestamp then entry ID, with no arbitrary score changes", () => {
  const base = { userId: null, alias: "A", xp: 20 };
  const rows = orderSeasonScores([{ ...base, id: "c", joinedAt: date(1) }, { ...base, id: "a", joinedAt: date(1) }, { ...base, id: "b", joinedAt: date(2), xp: 21 }]);
  assert.deepEqual(rows.map(r => [r.id, r.rank]), [["b", 1], ["a", 2], ["c", 3]]);
});
