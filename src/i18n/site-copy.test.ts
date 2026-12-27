import { strict as assert } from "node:assert";
import { test } from "node:test";
import { SUBJECTS } from "../lib/taxonomy";
import { locales } from "./config";
import { getDictionary } from "./dictionaries";
import { getHomeSubjectsHint } from "./home-intro";
import { getTeacherIntro } from "./teacher-intro";

test("homepage subject copy interpolates the catalog size in every locale", () => {
  for (const locale of locales) {
    const hint = getHomeSubjectsHint(locale, SUBJECTS.length);
    const count = new Intl.NumberFormat(locale).format(SUBJECTS.length);
    assert.ok(hint.includes(count), locale);
    assert.ok(!hint.includes("{n}"), locale);
    assert.notEqual(hint, getHomeSubjectsHint(locale, SUBJECTS.length + 1), locale);
  }
});

test("homepage subtitle and teacher landing-page copy are translated in all eight locales", () => {
  const subtitles = locales.map((locale) => getDictionary(locale).home.subtitle);
  assert.equal(new Set(subtitles).size, locales.length);
  const teacherCopy = locales.map(getTeacherIntro);
  for (const key of Object.keys(teacherCopy[0]) as (keyof (typeof teacherCopy)[number])[]) {
    if (key === "guideSteps") {
      for (const [i] of teacherCopy[0].guideSteps.entries()) {
        for (const field of ["title", "text"] as const) {
          const values = teacherCopy.map(copy => copy.guideSteps[i][field]);
          assert.ok(values.every(value => value.trim()), field);
          assert.equal(new Set(values).size, locales.length, field);
        }
      }
      continue;
    }
    const values = teacherCopy.map((copy) => copy[key]);
    assert.ok(values.every((value) => value.trim()), key);
    assert.equal(new Set(values).size, locales.length, key);
  }
});
