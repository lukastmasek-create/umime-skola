import test from "node:test";
import assert from "node:assert/strict";
import { SLUG_ALPHABET, SLUG_LENGTH, generateSlug, parseSlug } from "./slug.ts";
import { DEFAULT_SETTINGS, parseSettingsPatch, settingsFromRow } from "./settings.ts";
import { toPublicCard, toPublicView, type ProfileSource } from "./projection.ts";
import {
  DECLINE_COOLDOWN_MS, MAX_FRIENDS, MAX_PENDING_OUT, decideRequest, decideRespond, pairKey, relationshipOf,
  type FriendRow, type RequestInput,
} from "./friendship.ts";
import { REACTION_KINDS, countsFromGroups, isReactionKind, toggleDecision } from "./reactions.ts";
import { ACHIEVEMENT_TOTAL, canCompare, compareAchievements, completedAchievementIds } from "./achievements.ts";
import { SOCIAL_LIMITS, limitKey } from "./rate-config.ts";

test("slug: délka, abeceda, unikátnost a nepředvídatelnost", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const s = generateSlug();
    assert.equal(s.length, SLUG_LENGTH);
    assert.ok([...s].every((c) => SLUG_ALPHABET.includes(c)));
    assert.equal(parseSlug(s), s);
    seen.add(s);
  }
  assert.equal(seen.size, 500);
  assert.ok(!/[01ilo]/.test([...seen].join("")));
});

test("slug: rejection sampling zahodí zkreslené bajty a rozdělení je rovnoměrné", () => {
  // 248 a víc se zahazuje (256 % 31 = 8), jinak by první znaky byly častější.
  let calls = 0;
  const s = generateSlug((n) => {
    calls++;
    return new Uint8Array(n).fill(calls === 1 ? 255 : 0);
  });
  assert.equal(s, SLUG_ALPHABET[0].repeat(SLUG_LENGTH));
  const counts = new Map<string, number>();
  for (let i = 0; i < 4000; i++) for (const c of generateSlug()) counts.set(c, (counts.get(c) ?? 0) + 1);
  const expected = (4000 * SLUG_LENGTH) / SLUG_ALPHABET.length;
  for (const c of SLUG_ALPHABET) assert.ok(Math.abs((counts.get(c) ?? 0) - expected) < expected * 0.15, c);
});

test("slug: parseSlug odmítá cizí tvary", () => {
  for (const bad of [null, undefined, 5, "", "abc", "id-cl9x8abcdefgh", "a".repeat(40), "ABCDEFGHJKMN!@#$", "0o1l0o1l0o1l0o1l", "../../etc/passwd", "a@b.cz"]) assert.equal(parseSlug(bad), null);
  assert.equal(parseSlug("  ABCDEFGHJKMNPQRS "), "abcdefghjkmnpqrs");
});

test("nastavení: výchozí stav je soukromý, přísná validace", () => {
  assert.equal(DEFAULT_SETTINGS.enabled, false);
  assert.deepEqual(settingsFromRow(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettingsPatch({ enabled: true, show: { level: true } }), { enabled: true, showLevel: true });
  assert.deepEqual(parseSettingsPatch({}), {});
  for (const bad of [null, [], "x", { enabled: "true" }, { enabled: 1 }, { slug: "abc" }, { userId: "x" }, { show: { email: true } }, { show: [] }, { show: { level: "yes" } }, { show: null }]) {
    assert.equal(parseSettingsPatch(bad), null, JSON.stringify(bad));
  }
  assert.equal(settingsFromRow({ enabled: true, showName: true, showLevel: false, showRank: true, showAchievements: false, allowFriendRequests: true, allowReactions: false }).show.rank, true);
});

const PRIVATE: ProfileSource = {
  name: "Jana Nováková",
  avatar: "cat",
  title: "rookie",
  frame: "gold",
  banner: "sunset",
  custom: { cat: { colors: { head: "#ff5d73", evil: "#000000" }, worn: ["witch-hat"], pattern: "dots", patternColor: "#123456", secret: "x" }, fox: { colors: { head: "#abcdef" } } },
  level: 12,
  rank: 7,
  achievements: ["first-test", "bogus-id", "streak-7"],
  email: "jana@example.com",
  userId: "cl9x8secretuserid",
  schoolId: "school-777",
  points: 98765,
  unlocks: ["avatar:dragon"],
  streak: { current: 41 },
  teams: ["tym-x"],
  favorites: { avatar: ["fox"] },
  icon: "/api/avatar-ikona/cl9x8secretuserid?v=3",
};
const SECRETS = ["jana@example.com", "cl9x8secretuserid", "school-777", "98765", "avatar:dragon", "tym-x", "41", "fox", "#abcdef", "evil", "secret", "avatar-ikona", "bogus-id"];

test("projekce: soukromá pole se nikdy neobjeví, ani při všech přepínačích zapnutých", () => {
  const all = { enabled: true, allowFriendRequests: true, allowReactions: true, show: { name: true, level: true, rank: true, achievements: true } };
  for (const settings of [DEFAULT_SETTINGS, all]) {
    const json = JSON.stringify(toPublicView(PRIVATE, settings)) + JSON.stringify(toPublicCard("slugslugslugslug", PRIVATE, settings));
    for (const s of SECRETS) assert.ok(!json.includes(s), `únik: ${s}`);
  }
  const keys = Object.keys(toPublicView(PRIVATE, all)).sort();
  assert.deepEqual(keys, ["achievementTotal", "achievements", "allowFriendRequests", "allowReactions", "avatar", "banner", "custom", "frame", "level", "name", "rank", "title"]);
});

test("projekce: jméno, úroveň, pořadí a úspěchy jen na žádost vlastníka", () => {
  const v = toPublicView(PRIVATE, DEFAULT_SETTINGS);
  assert.equal(v.name, null);
  assert.ok(!("level" in v) && !("rank" in v) && !("achievements" in v));
  assert.equal(v.avatar, "cat");
  const w = toPublicView(PRIVATE, { ...DEFAULT_SETTINGS, show: { name: true, level: true, rank: true, achievements: true } });
  assert.equal(w.name, "Jana Nováková");
  assert.equal(w.level, 12);
  assert.equal(w.rank, 7);
  assert.deepEqual(w.achievements?.map((a) => a.id), ["first-test", "streak-7"]);
  assert.equal(w.custom.pattern, "dots");
  assert.deepEqual(w.custom.worn, ["witch-hat"]);
});

test("projekce: neplatné hodnoty se normalizují", () => {
  const v = toPublicView({ avatar: "nope", title: "hacker", frame: "x", banner: "y", custom: null, name: "  \u0007  ", level: -3, rank: NaN }, { ...DEFAULT_SETTINGS, show: { name: true, level: true, rank: true, achievements: false } });
  assert.equal(v.title, null);
  assert.equal(v.frame, null);
  assert.equal(v.banner, null);
  assert.equal(v.name, null);
  assert.ok(!("level" in v) && !("rank" in v));
});

const now = new Date("2026-12-05T12:00:00Z");
const base: RequestInput = { me: "a", target: "b", targetOpen: true, meEnabled: true, existing: null, myPending: 0, myFriends: 0, targetFriends: 0, targetPendingIn: 0, now };
const row = (over: Partial<FriendRow>): FriendRow => ({ requesterId: "a", addresseeId: "b", status: "PENDING", updatedAt: now, ...over });

test("přátelství: pairKey nezávisí na pořadí", () => {
  assert.equal(pairKey("a", "b"), pairKey("b", "a"));
});

test("přátelství: žádost, pravidla a limity", () => {
  assert.deepEqual(decideRequest(base), { kind: "create" });
  assert.deepEqual(decideRequest({ ...base, target: "a" }), { kind: "error", code: "self" });
  assert.deepEqual(decideRequest({ ...base, targetOpen: false }), { kind: "error", code: "not-found" });
  assert.deepEqual(decideRequest({ ...base, meEnabled: false }), { kind: "error", code: "enable-profile" });
  assert.deepEqual(decideRequest({ ...base, myPending: MAX_PENDING_OUT }), { kind: "error", code: "too-many-pending" });
  assert.deepEqual(decideRequest({ ...base, myFriends: MAX_FRIENDS }), { kind: "error", code: "too-many-friends" });
  assert.deepEqual(decideRequest({ ...base, targetFriends: MAX_FRIENDS }), { kind: "error", code: "target-unavailable" });
  assert.deepEqual(decideRequest({ ...base, existing: row({}) }), { kind: "already-pending" });
  assert.deepEqual(decideRequest({ ...base, existing: row({ status: "ACCEPTED" }) }), { kind: "already-friends" });
});

test("přátelství: protisměrná čekající žádost se rovnou přijme", () => {
  assert.deepEqual(decideRequest({ ...base, existing: row({ requesterId: "b", addresseeId: "a" }) }), { kind: "auto-accept" });
  assert.deepEqual(decideRequest({ ...base, myFriends: MAX_FRIENDS, existing: row({ requesterId: "b", addresseeId: "a" }) }), { kind: "error", code: "too-many-friends" });
});

test("přátelství: cooldown po odmítnutí", () => {
  const declined = row({ status: "DECLINED", updatedAt: new Date(now.getTime() - 1000) });
  assert.deepEqual(decideRequest({ ...base, existing: declined }), { kind: "error", code: "cooldown" });
  const old = row({ status: "DECLINED", updatedAt: new Date(now.getTime() - DECLINE_COOLDOWN_MS) });
  assert.deepEqual(decideRequest({ ...base, existing: old }), { kind: "recreate" });
  // Kdo odmítl, smí požádat sám.
  assert.deepEqual(decideRequest({ ...base, existing: row({ requesterId: "b", addresseeId: "a", status: "DECLINED" }) }), { kind: "recreate" });
});

test("přátelství: kdo smí přijmout, odmítnout, zrušit a odebrat", () => {
  const ctx = { myFriends: 0, otherFriends: 0, otherPublic: true };
  const pending = row({});
  assert.deepEqual(decideRespond("accept", pending, "b", ctx), { kind: "set-accepted" });
  assert.deepEqual(decideRespond("accept", pending, "a", ctx), { kind: "error", code: "forbidden" });
  assert.deepEqual(decideRespond("accept", pending, "c", ctx), { kind: "error", code: "not-found" });
  assert.deepEqual(decideRespond("accept", null, "b", ctx), { kind: "error", code: "not-found" });
  assert.deepEqual(decideRespond("accept", pending, "b", { ...ctx, otherPublic: false }), { kind: "error", code: "requester-unavailable" });
  assert.deepEqual(decideRespond("accept", pending, "b", { ...ctx, otherFriends: MAX_FRIENDS }), { kind: "error", code: "too-many-friends" });
  assert.deepEqual(decideRespond("decline", pending, "b", ctx), { kind: "set-declined" });
  assert.deepEqual(decideRespond("decline", pending, "a", ctx), { kind: "error", code: "forbidden" });
  assert.deepEqual(decideRespond("cancel", pending, "a", ctx), { kind: "delete" });
  assert.deepEqual(decideRespond("cancel", pending, "b", ctx), { kind: "error", code: "forbidden" });
  const friends = row({ status: "ACCEPTED" });
  assert.deepEqual(decideRespond("remove", friends, "a", ctx), { kind: "delete" });
  assert.deepEqual(decideRespond("remove", friends, "b", ctx), { kind: "delete" });
  assert.deepEqual(decideRespond("remove", pending, "a", ctx), { kind: "error", code: "forbidden" });
  assert.deepEqual(decideRespond("accept", friends, "b", ctx), { kind: "error", code: "forbidden" });
});

test("přátelství: vztah diváka, odmítnutí se tváří jako žádný vztah", () => {
  assert.equal(relationshipOf(null, "b", row({})), "none");
  assert.equal(relationshipOf("b", "b", null), "self");
  assert.equal(relationshipOf("a", "b", null), "none");
  assert.equal(relationshipOf("a", "b", row({})), "outgoing");
  assert.equal(relationshipOf("b", "a", row({})), "incoming");
  assert.equal(relationshipOf("a", "b", row({ status: "ACCEPTED" })), "friends");
  assert.equal(relationshipOf("a", "b", row({ status: "DECLINED" })), "none");
});

test("reakce: pevný seznam a součty", () => {
  assert.deepEqual([...REACTION_KINDS], ["star", "clap", "fire", "heart"]);
  for (const k of REACTION_KINDS) assert.ok(isReactionKind(k));
  for (const bad of ["Star", "like", "", null, 3, "star ", "<b>"]) assert.ok(!isReactionKind(bad));
  assert.deepEqual(countsFromGroups([{ kind: "star", count: 3 }, { kind: "evil", count: 9 }, { kind: "fire", count: -2 }]), { star: 3, clap: 0, fire: 0, heart: 0 });
  assert.equal(toggleDecision(true), "remove");
  assert.equal(toggleDecision(false), "add");
});

test("úspěchy: splněná id z čísel a porovnání jen počty", () => {
  const ids = completedAchievementIds({ tests: 10, games: 0, escapeRooms: 0, bestStreak: 7, level: 5 });
  assert.deepEqual(ids, ["first-test", "tests-10", "streak-7", "level-5"]);
  const c = compareAchievements(["first-test", "tests-10", "x"], ["first-test", "streak-7", "streak-7"]);
  assert.deepEqual(c, { shared: 1, onlyMine: 1, onlyTheirs: 1, total: ACHIEVEMENT_TOTAL });
  assert.deepEqual(compareAchievements([], []), { shared: 0, onlyMine: 0, onlyTheirs: 0, total: ACHIEVEMENT_TOTAL });
});

test("úspěchy: porovnání jen když obě strany ukazují a divák je přihlášený", () => {
  const on = { enabled: true, showAchievements: true };
  assert.ok(canCompare({ signedIn: true, ...on }, on));
  assert.ok(!canCompare({ signedIn: false, ...on }, on));
  assert.ok(!canCompare({ signedIn: true, enabled: true, showAchievements: false }, on));
  assert.ok(!canCompare({ signedIn: true, enabled: false, showAchievements: true }, on));
  assert.ok(!canCompare({ signedIn: true, ...on }, { enabled: true, showAchievements: false }));
  assert.ok(!canCompare({ signedIn: true, ...on }, { enabled: false, showAchievements: true }));
});

test("limity: okna do jednoho dne a klíč nenese obsah", () => {
  for (const l of Object.values(SOCIAL_LIMITS)) assert.ok(l.windowSec > 0 && l.windowSec <= 86400 && l.limit > 0);
  assert.equal(limitKey("reaction", "u:abc"), "social:reaction:u:abc");
});
