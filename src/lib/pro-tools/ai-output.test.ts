import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAiOutput, photoOutput, notesOutput, oralOutput, distractorOutput } from "./ai-output.ts";
test("AI structured output rejects malformed JSON, wrong arrays, nulls and missing fields", () => {
  for (const raw of ["nonsense", "{oops}", "null", "[]", "{}", '{"cards":"bad"}', '{"cards":[null]}']) assert.equal(parseAiOutput(raw, notesOutput), null);
  assert.equal(parseAiOutput('{"examples":{}}', photoOutput), null);
  assert.equal(parseAiOutput('{"wrong":[1]}', distractorOutput), null);
  assert.equal(parseAiOutput('{"score":"ten"}', oralOutput), null);
});
test("AI output accepts fenced JSON and caps presentation fields", () => {
  const result = parseAiOutput('```json\n' + JSON.stringify({ title: "x".repeat(100), cards: [{ front: " question ", back: "answer" }] }) + '\n```', notesOutput);
  assert.equal(result?.title.length, 80);
  assert.equal(result?.cards[0].front, "question");
  assert.equal(parseAiOutput('{"score":14}', oralOutput)?.score, 10);
});
