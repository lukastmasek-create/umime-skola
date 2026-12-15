import assert from "node:assert/strict";
import test from "node:test";
import { locales } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";

test("Czech home keeps its description and gives an explicit title without duplicating the brand", () => {
  const description = "Kurzy, kvízy s vysvětlením a hry.";
  const m = pageMetadata("cs", "", "Připrav se na základku", description, { absoluteTitle: true });
  assert.deepEqual(m.title, { absolute: "Procvičování učiva a přijímačky | Učíme se hrou" });
  assert.equal(m.openGraph?.title, "Procvičování učiva a přijímačky | Učíme se hrou");
  assert.equal(m.description, description);
  assert.equal(m.alternates?.canonical, "/cs");
  assert.equal(m.alternates?.languages?.["x-default"], "/cs");
});

test("Czech course catalog and admissions have distinct snippets and matching share text", () => {
  const all = pageMetadata("cs", "/kurzy", "Kurzy", "Vyber si sekci.");
  const exams = pageMetadata("cs", "/kurzy/prijimacky", "Přijímačky", "Obecný popisek.");
  assert.equal(all.title, "Online kurzy a procvičování");
  assert.equal(exams.title, "Přijímačky na střední školy: procvičování");
  assert.match(all.description ?? "", /předmětu a ročníku/);
  assert.match(exams.description ?? "", /matematiku a češtinu/);
  assert.notEqual(all.description, exams.description);
  for (const [result, path] of [[all, "/kurzy"], [exams, "/kurzy/prijimacky"]] as const) {
    assert.equal(result.openGraph?.description, result.description);
    assert.equal(result.twitter?.description, result.description);
    assert.equal(result.alternates?.canonical, `/cs${path}`);
    for (const locale of locales) assert.equal(result.alternates?.languages?.[locale], `/${locale}${path}`);
  }
});

test("other routes and all non-Czech versions keep the page's original copy", () => {
  const paths = ["", "/kurzy", "/kurzy/prijimacky"];
  for (const locale of locales) {
    if (locale === "cs") continue;
    for (const path of paths) {
      const m = pageMetadata(locale, path, "Route title", "Route description");
      assert.equal(m.title, "Route title");
      assert.equal(m.description, "Route description");
      assert.equal(m.alternates?.canonical, `/${locale}${path}`);
    }
  }
  const course = pageMetadata("cs", "/kurzy/prijimacky/ukazka", "Kurz", "Náš kurz.", { hasTranslations: false });
  assert.equal(course.title, "Kurz");
  assert.equal(course.description, "Náš kurz.");
  assert.deepEqual(course.alternates, { canonical: "/cs/kurzy/prijimacky/ukazka" });
});
