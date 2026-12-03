import assert from "node:assert/strict";
import test from "node:test";
import { courseJsonLd, courseMetaDescription, serializeJsonLd, type CourseSeoInput } from "./course-seo.ts";

const input: CourseSeoInput = {
  locale: "cs",
  categorySlug: "zakladni",
  categoryLabel: "Základní škola",
  coursesLabel: "Kurzy",
  courseSlug: "cj-cteni-porozumeni",
  title: "Čtení s porozuměním",
  description: "Krátké texty a otázky k nim.",
  gradeLabel: "4. třída",
  questionCount: 120,
  levelCount: 5,
};

test("popisek doplní počty a ročník", () => {
  const text = courseMetaDescription(input, "záloha");
  assert.match(text, /^Krátké texty a otázky k nim\. 120 otázek v 5 úrovních/);
  assert.match(text, /4\. třída/);
});

test("bez otázek nebo úrovní zůstane původní popisek", () => {
  assert.equal(courseMetaDescription({ ...input, questionCount: 0 }, "záloha"), "Krátké texty a otázky k nim.");
  assert.equal(courseMetaDescription({ ...input, description: null, levelCount: 0 }, "záloha"), "záloha");
});

test("JSON-LD má drobečky a kurz s absolutními adresami", () => {
  const graph = courseJsonLd(input, "popis")["@graph"];
  const crumbs = graph[0] as { itemListElement: { position: number; item: string }[] };
  assert.equal(crumbs.itemListElement.length, 4);
  assert.ok(crumbs.itemListElement.every((c) => c.item.startsWith("https://")));
  const course = graph[1] as { "@type": string; isAccessibleForFree: boolean };
  assert.equal(course["@type"], "Course");
  assert.equal(course.isAccessibleForFree, true);
});

test("serializace escapuje znak <", () => {
  assert.ok(!serializeJsonLd({ a: "</script>" }).includes("<"));
});
