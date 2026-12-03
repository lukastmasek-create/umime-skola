import assert from "node:assert/strict";
import test from "node:test";
import { matchesCourseSubjectScope, readCourseSubjectScope } from "./course-catalog-state";

const courses = [
  { id: "primary-3", category: "ZAKLADNI", grade: 3 },
  { id: "primary-4", category: "ZAKLADNI", grade: 4 },
  { id: "secondary-3", category: "STREDNI", grade: 3 },
  { id: "exam", category: "PRIJIMACKY", grade: null },
];

test("matches the grade inside the requested category, without changing global summaries", () => {
  const idsFor = (query: string) => {
    const scope = readCourseSubjectScope(new URLSearchParams(query));
    assert.ok(scope);
    return courses.filter((course) => matchesCourseSubjectScope(course, scope)).map(({ id }) => id);
  };

  assert.deepEqual(idsFor("category=zakladni&trida=3"), ["primary-3"]);
  assert.deepEqual(idsFor("category=zakladni"), ["primary-3", "primary-4"]);
  assert.deepEqual(idsFor("category=prijimacky"), ["exam"]);
  assert.deepEqual(idsFor(""), courses.map(({ id }) => id));
});

test("rejects a grade outside its category rather than returning global progress", () => {
  for (const query of ["trida=3", "category=unknown", "category=stredni&trida=9", "category=prijimacky&trida=1"]) {
    assert.equal(readCourseSubjectScope(new URLSearchParams(query)), null);
  }
});
