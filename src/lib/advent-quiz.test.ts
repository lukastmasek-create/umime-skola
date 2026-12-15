import test from "node:test";
import assert from "node:assert/strict";
import { ADVENT_QUIZ, adventQuiz } from "../i18n/advent-quiz.ts";
import { locales } from "../i18n/config.ts";
import { ADVENT_DOORS } from "./advent.ts";
import { ADVENT_QUIZ_OPTIONS, adventQuizKey, parseQuizAnswers } from "./advent-quiz.ts";

test("každé z 24 okének má otázku se třemi různými odpověďmi a platným klíčem", () => {
  assert.equal(ADVENT_QUIZ.length, ADVENT_DOORS);
  for (const [index, quiz] of ADVENT_QUIZ.entries()) {
    const day = index + 1;
    assert.equal(quiz.options.length, ADVENT_QUIZ_OPTIONS, `okénko ${day}: počet odpovědí`);
    assert.ok([0, 1, 2].includes(quiz.answer), `okénko ${day}: index správné odpovědi`);
    for (const locale of locales) {
      assert.ok(quiz.subject[locale].trim(), `okénko ${day}: předmět ${locale}`);
      assert.ok(quiz.question[locale].trim(), `okénko ${day}: otázka ${locale}`);
      assert.ok(quiz.why[locale].trim(), `okénko ${day}: vysvětlení ${locale}`);
      quiz.options.forEach((option, i) => assert.ok(option[locale].trim(), `okénko ${day}: odpověď ${i} ${locale}`));
    }
    assert.equal(new Set(quiz.options.map((option) => option.cs)).size, ADVENT_QUIZ_OPTIONS, `okénko ${day}: odpovědi se opakují`);
    assert.notEqual(quiz.question.cs, quiz.question.en, `okénko ${day}: chybí anglická otázka`);
  }
});

test("správná odpověď se nedrží jednoho místa", () => {
  const counts = [0, 0, 0];
  for (const quiz of ADVENT_QUIZ) counts[quiz.answer]++;
  assert.ok(counts.every((n) => n >= 4), `rozložení správných odpovědí: ${counts.join("/")}`);
});

test("otázky o konkrétním dni sedí na datum okénka", () => {
  const cs = (day: number) => adventQuiz(day)!.question.cs;
  assert.match(cs(4), /Barbor/);
  assert.match(cs(5), /Mikuláš/);
  assert.match(cs(6), /Mikuláš/);
  assert.match(cs(13), /Lucie/);
  assert.match(cs(21), /slunovrat/);
  assert.match(cs(24), /dárky/);
});

test("otázku má jen okénko 1 až 24", () => {
  assert.equal(adventQuiz(0), null);
  assert.equal(adventQuiz(25), null);
  assert.equal(adventQuiz(1.5), null);
  assert.ok(adventQuiz(1) && adventQuiz(24));
});

test("uložené odpovědi se čtou jen z platných dvojic", () => {
  assert.equal(adventQuizKey(2026), "umime:advent-quiz:2026");
  assert.deepEqual(parseQuizAnswers('{"3":1,"24":0,"25":1,"0":1,"7":3,"8":-1,"9":1.5,"x":1,"10":"1"}'), { 3: 1, 24: 0 });
  assert.deepEqual(parseQuizAnswers(null), {});
  assert.deepEqual(parseQuizAnswers("nejde to"), {});
  assert.deepEqual(parseQuizAnswers("[1,2]"), {});
  assert.deepEqual(parseQuizAnswers("null"), {});
});
