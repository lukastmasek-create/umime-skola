import assert from "node:assert/strict";
import test from "node:test";
import { materialSubjectJsonLd, materialTopicJsonLd } from "./materials-seo.ts";

test("téma má drobečky, český obsah a odkaz na předmět", () => {
  const graph = materialTopicJsonLd({
    locale: "en",
    indexTitle: "Study materials",
    subjectSlug: "matematika",
    subjectLabel: "Mathematics",
    topicSlug: "cisla-do-100",
    title: "Čísla do 100",
    intro: "Jak čísla čteme.",
    levelLabel: "Úplné základy",
  })["@graph"] as Record<string, unknown>[];
  const crumbs = graph[0].itemListElement as { position: number; item: string }[];
  assert.deepEqual(crumbs.map((c) => c.position), [1, 2, 3, 4]);
  assert.equal(crumbs[3].item, "https://ucimesehrou.org/en/materialy/matematika/cisla-do-100");
  assert.equal(graph[1].inLanguage, "cs");
  assert.equal(graph[1].isAccessibleForFree, true);
});

test("předmět vypíše všechna témata s absolutními adresami", () => {
  const graph = materialSubjectJsonLd({
    locale: "cs",
    indexTitle: "Výukové materiály",
    subjectSlug: "matematika",
    subjectLabel: "Matematika",
    description: "popis",
    topics: [{ slug: "a", title: "A" }, { slug: "b", title: "B" }],
  })["@graph"] as Record<string, unknown>[];
  const list = (graph[1].mainEntity as { numberOfItems: number; itemListElement: { url: string }[] });
  assert.equal(list.numberOfItems, 2);
  assert.equal(list.itemListElement[1].url, "https://ucimesehrou.org/cs/materialy/matematika/b");
});
