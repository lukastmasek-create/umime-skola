import assert from "node:assert/strict";
import test from "node:test";
import { cleanQuestions } from "../live/logic.ts";
import { cleanSnapshot, gradeAttempt, toPublic } from "../teams/logic.ts";

const prefix = "A".repeat(180);
const question = {
  prompt: "B".repeat(360) + " Co z textu vyplývá?",
  options: [prefix + " ne", prefix + " ano", "C", "D"],
  correctIndex: 1,
  explanation: "E".repeat(575),
};

test("živá hra zachová závěr ukázky i rozlišení podobných odpovědí po načtení místnosti", () => {
  const room = cleanQuestions([{ ...question, id: "q_ukazka_0" }], "course");
  assert.deepEqual(room, [question]);
  assert.deepEqual(cleanQuestions(room, "snapshot"), [question]);
});

test("zadání po načtení i kopírování používá stejné úplné možnosti a správný index", () => {
  const assignment = cleanSnapshot([{ ...question, id: "q_ukazka_0", answers: [] }], "course");
  const copy = cleanSnapshot(cleanSnapshot(assignment, "snapshot"), "snapshot");
  assert.deepEqual(copy, [{ ...question, answers: [] }]);
  assert.deepEqual(toPublic(copy), [{ id: 0, prompt: question.prompt, options: question.options, gaps: 0 }]);
  assert.equal(gradeAttempt(copy, { "0": { choice: 1 } }).correct, 1);
  assert.equal(gradeAttempt(copy, { "0": { choice: 0 } }).correct, 0);
});

test("vlastní obsah má původní limity bez ohledu na dodané ID a zdroj", () => {
  const raw = [{ ...question, id: "q_ukazka_0", source: "course", prompt: "Z".repeat(650) }];
  const [live] = cleanQuestions(raw);
  const [team] = cleanSnapshot(raw);
  assert.deepEqual([live.prompt.length, live.options[0].length, live.explanation?.length], [300, 120, 400]);
  assert.deepEqual([team.prompt.length, team.options[0].length, team.explanation.length], [400, 160, 400]);
  assert.deepEqual(cleanQuestions([live], "snapshot"), [live]);
  assert.deepEqual(cleanSnapshot([team], "snapshot"), [team]);
});
