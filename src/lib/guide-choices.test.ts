import assert from "node:assert/strict";
import test from "node:test";
import { locales } from "@/i18n/config";
import { getGuideChoices } from "./guide-choices";
import type { LastCourse } from "./last-course";

const last: LastCourse = {
  category: "zakladni", course: "mat-zlomky-pocitani", title: "Zlomky", kind: "kurz", difficulty: 2, at: 1,
};
const course = "/kurzy/zakladni/mat-zlomky-pocitani";

function paths(route: string, loggedIn = false) {
  return getGuideChoices("cs", "/cs" + route, last, loggedIn).map(({ path }) => path);
}

test("home keeps the last course first, without leaking resume onto unrelated pages", () => {
  assert.deepEqual(paths("/"), [course + "/kurz/2", "/kurzy", "/denni-kviz", "/hrat-spolecne"]);
  assert.deepEqual(paths("/kontakt"), ["/o-nas", "/ochrana-soukromi", "/podminky"]);
  assert.deepEqual(paths("/kurzy").slice(1), ["/kurzy/zakladni", "/kurzy/stredni", "/kurzy/prijimacky", "/kurzy/maturita"]);
});

test("course links preserve the chosen subject, valid filters and the current game level", () => {
  const filter = "?predmet=matematika&trida=5&q=zlomky";
  assert.deepEqual(paths("/kurzy/zakladni" + filter), ["#vyber-kurzu", "/materialy/matematika", "/kurzy"]);
  assert.ok(paths(course + filter).includes("/kurzy/zakladni" + filter + "#vyber-kurzu"));
  assert.ok(paths(course).includes("#testy-kurzu"));
  assert.equal(paths(course + "/kurz/3/hra/pexeso")[0], course + "/kurz/3");
  assert.ok(paths(course + "/test/1").includes(course + "#kurzy-kurzu"));
  assert.ok(paths("/kurzy/zakladni?predmet=spanelstina").includes("/materialy"));
  assert.ok(paths("/materialy/matematika/zlomky").includes("/kurzy/zakladni?predmet=matematika"));
  assert.ok(!paths("/materialy/vytvarka").some(path => path.includes("predmet=")));
});

test("game guide links use the real controls and safe local sign-in returns", () => {
  assert.deepEqual(paths("/hrat-spolecne"), ["#live-pin", "/hrat-spolecne/nova", "#mode-title"]);
  assert.equal(paths("/hrat-spolecne/sady/my-set/hra/pexeso", true)[0], "/hrat-spolecne/sady/my-set");
  assert.deepEqual(paths("/stale-hry"), ["#game-worlds", "#quests", "/denni-kviz"]);
  assert.equal(paths("/stale-hry/farma")[0], "/prihlaseni?next=%2Fcs%2Fstale-hry%2Ffarma");
  assert.equal(paths("/stale-hry/farma", true)[0], "/stale-hry#quests");
  assert.equal(paths("/prihlaseni?role=teacher&next=%2Fcs%2Ftymy")[0], "/registrace?role=teacher&next=%2Fcs%2Ftymy");
  assert.equal(paths("/registrace?role=admin&next=%2Fen%2Ftymy")[0], "/prihlaseni");
});

test("all guide groups have distinct labelled actions in all eight locales, signed in or out", () => {
  const routes = [
    "", "kurzy", "kurzy/zakladni", "kurzy/sablony", "kurzy/zakladni/mat", "kurzy/zakladni/mat/test/1",
    "materialy", "materialy/chemie", "materialy/informatika/pc", "hledat", "stale-hry", "stale-hry/mesto",
    "unikovky", "unikovky/observatory", "hrat-spolecne", "hrat-spolecne/000123", "hrat-spolecne/nova",
    "hrat-spolecne/sady", "denni-kviz", "prehled", "prihlaseni", "registrace", "profil", "pokoj", "nastaveni",
    "tymy", "tymy/demo", "ucitele", "zaci", "zebricky", "hrac/example", "parta", "obchod", "trziste",
    "pro", "pro/plan", "rodina", "skola", "platba", "kontakt", "o-nas", "podminky", "zasady-cookies",
    "ochrana-soukromi", "mapa", "opakovani", "konstelace", "uhni", "simulace/obvody", "unknown",
  ];
  for (const locale of locales) for (const route of routes) for (const user of [true, false]) {
    const choices = getGuideChoices(locale, `/${locale}/${route}`, last, user);
    assert.ok(choices.length >= 2 && choices.length <= 5, route);
    assert.equal(new Set(choices.map(c => c.path)).size, choices.length, route);
    for (const { path, name, description } of choices) {
      assert.match(path, /^(?:\/[a-z]|#[a-z])/);
      assert.notEqual(path, "/" + route);
      assert.ok(name.trim() && description.trim(), locale + "/" + route);
    }
  }
});
