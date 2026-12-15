import assert from "node:assert/strict";
import test from "node:test";
import { polishQuestion, publicCourseQuestion } from "./server.ts";

const row = {
  id: "q_cj-8-puvod-slov-prejata_62",
  prompt: "Patří pojem „pizza“ k popisu „anglicismus“?",
  options: [
    "Ano, patří.",
    "Ne, patří k popisu „italismus“.",
    "Ne, patří k popisu „galicismus“.",
    "Ne, patří k popisu „přejatá z angličtiny“.",
  ],
  correctIndex: 1,
  explanation: "pizza: italismus.",
  answers: [],
  course: { title: "Původ slov" },
};

test("veřejná otázka má stejné znění a pořadí jako vyhodnocení, ale neprozradí klíč", () => {
  const original = structuredClone(row);
  const review = polishQuestion(row);
  assert.notEqual(review.prompt, original.prompt);
  assert.equal(review.correctIndex, original.correctIndex);
  assert.match(review.options[review.correctIndex], /italismus/u);
  assert.deepEqual(publicCourseQuestion(row), { id: row.id, prompt: review.prompt, options: review.options });
  assert.deepEqual(row, original);
});

test("úprava vynechá jiné ID i nesoulad mezi otázkou a kurzem", () => {
  const personal = { ...row, id: "moje-otazka" };
  const unrelated = { ...row, courseId: "c_cj-8-jiny-kurz" };
  assert.equal(polishQuestion(personal), personal);
  assert.equal(polishQuestion(unrelated), unrelated);
  assert.deepEqual(publicCourseQuestion(personal), {
    id: personal.id, prompt: personal.prompt, options: personal.options,
  });
});
