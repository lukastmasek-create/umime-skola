import { strict as assert } from "node:assert";
import test from "node:test";
import { getMaterialSubjects, getTopics, getTopic } from "./index";
import { topicPractice } from "./practice";

test("all materials practice choices are distinct and have a valid key", () => {
  for (const subject of getMaterialSubjects()) {
    for (const topic of getTopics(subject.slug)) {
      for (const { question, options, answer } of topicPractice(topic).questions) {
        assert.match(question, /[^?]\?$/u, topic.slug);
        assert.ok(answer >= 0 && answer < options.length, question);
        const distinct = new Set(options.map((s) => s.normalize("NFC").trim().replace(/\s+/gu, " ")));
        assert.equal(distinct.size, options.length, question);
      }
    }
  }
});

test("questions on adding signed numbers say which signs to use", () => {
  const topic = getTopic("matematika", "cela-racionalni-cisla")?.topic;
  assert.ok(topic);
  const items = topicPractice(topic).questions.filter((q) => q.question.startsWith("Jak sečteš"));
  assert.equal(items.length, 2);
  for (const q of items) {
    const expected = q.question.includes("se stejným") ? "stejná znaménka:" : "různá znaménka:";
    assert.ok(q.options[q.answer].startsWith(expected));
  }
});
