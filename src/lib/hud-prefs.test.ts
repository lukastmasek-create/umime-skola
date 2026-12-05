import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HUD_PREFS, HUD_CARDS, QUALITY_SETTINGS, defaultQuality, dropCard, moveCard, normalizeHudPrefs, reorderVisible, samePrefs, setHidden, splitZones, visibleCards,
} from "./hud-prefs.ts";

test("normalizace zahodí neznámé a duplicitní karty a doplní chybějící", () => {
  const p = normalizeHudPrefs({ order: ["daily", "daily", "nope", 7, "practice"], hidden: ["recent", "recent", "x"] });
  assert.deepEqual(p.order, ["daily", "practice", "progress", "recent", "favorites"]);
  assert.deepEqual(p.hidden, ["recent"]);
  assert.deepEqual(normalizeHudPrefs(null), DEFAULT_HUD_PREFS);
  assert.deepEqual(normalizeHudPrefs("x"), DEFAULT_HUD_PREFS);
});

test("přesun přeskakuje skryté karty a drží hranice", () => {
  let p = setHidden(DEFAULT_HUD_PREFS, "progress", true);
  assert.deepEqual(visibleCards(p), ["practice", "daily", "recent", "favorites"]);
  p = moveCard(p, "daily", -1);
  assert.deepEqual(visibleCards(p), ["daily", "practice", "recent", "favorites"]);
  assert.equal(moveCard(p, "daily", -1), p);
  assert.equal(moveCard(p, "favorites", 1), p);
  assert.deepEqual(new Set(p.order), new Set(HUD_CARDS));
});

test("přetažení vloží kartu před cíl nebo na konec", () => {
  assert.deepEqual(dropCard(DEFAULT_HUD_PREFS, "favorites", "practice").order, ["favorites", "practice", "progress", "daily", "recent"]);
  assert.deepEqual(dropCard(DEFAULT_HUD_PREFS, "practice", null).order, ["progress", "daily", "recent", "favorites", "practice"]);
  assert.equal(dropCard(DEFAULT_HUD_PREFS, "daily", "daily"), DEFAULT_HUD_PREFS);
});

test("karty se dělí střídavě a skrytí všech je platný stav", () => {
  assert.deepEqual(splitZones(["practice", "progress", "daily"]), { left: ["practice", "daily"], right: ["progress"] });
  const all = HUD_CARDS.reduce((p, id) => setHidden(p, id, true), DEFAULT_HUD_PREFS);
  assert.deepEqual(visibleCards(all), []);
  assert.deepEqual(splitZones([]), { left: [], right: [] });
  assert.ok(samePrefs(all, normalizeHudPrefs(all)));
});

test("výchozí kvalita a nastavení jsou odstupňované", () => {
  assert.equal(defaultQuality(4, undefined, false), "low");
  assert.equal(defaultQuality(16, 2, false), "low");
  assert.equal(defaultQuality(8, 8, true), "medium");
  assert.equal(defaultQuality(undefined, undefined, false), "high");
  assert.ok(QUALITY_SETTINGS.low.particles < QUALITY_SETTINGS.medium.particles);
  assert.ok(QUALITY_SETTINGS.medium.particles < QUALITY_SETTINGS.high.particles);
});

test("přetažení mezi viditelnými kartami drží skryté na místě", () => {
  const p = setHidden(DEFAULT_HUD_PREFS, "progress", true); // practice, [progress], daily, recent, favorites
  assert.deepEqual(reorderVisible(p, "practice", "recent").order, ["daily", "progress", "recent", "practice", "favorites"]);
  assert.deepEqual(reorderVisible(p, "favorites", "practice").order, ["favorites", "progress", "practice", "daily", "recent"]);
  assert.equal(reorderVisible(p, "daily", "daily"), p);
  assert.equal(reorderVisible(p, "progress", "daily"), p);
  assert.deepEqual(new Set(reorderVisible(p, "daily", "favorites").order), new Set(HUD_CARDS));
});
