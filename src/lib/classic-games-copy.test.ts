import { strict as assert } from "node:assert";
import test from "node:test";
import type { GameQuestion } from "@/i18n/game";
import { toHangman, toPairs, toWords } from "./classic-games";

test("classic games retain the full passage and task, even on long questions", () => {
  const passage = "Eva hledala po celé škole. ".repeat(9) + "Nakonec zastavila před knihovnou.";
  const prompt = `Přečti si ukázku: „${passage}“ Před kterou místností Eva zastavila?`;
  const q: GameQuestion = {
    prompt, options: ["knihovna", "jídelna", "tělocvična", "sborovna"], correctIndex: 0,
    explanation: "Eva zastavila před knihovnou.",
  };
  assert.equal(toPairs([q], 1)[0].prompt, prompt);
  assert.equal(toHangman([q], 1)[0].prompt, prompt);
  assert.equal(toWords([q], 1)[0].clue, prompt);
  const longAnswer = "ve školní knihovně na konci dlouhé chodby v přízemí";
  assert.equal(toPairs([{ ...q, options: [longAnswer, ...q.options.slice(1)] }], 1)[0].answer, longAnswer);
});
