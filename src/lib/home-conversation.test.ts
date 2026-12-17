import assert from "node:assert/strict";
import test from "node:test";
import { locales } from "@/i18n/config";
import { getGuideChoices } from "./guide-choices";
import { answerGuide, type Prompt } from "./home-conversation";

const home = getGuideChoices("cs", "/cs", null, false);
const ask = (question: string) => answerGuide("cs", { question }, home, false);

test("Czech questions return known paths, never the entered text or PIN", () => {
  assert.equal(ask("Chci matiku pro 5. třídu").links[0].path, "/kurzy/zakladni?predmet=matematika&trida=5#vyber-kurzu");
  assert.equal(ask("Kde je angličtina?").links[0].path, "/kurzy/zakladni?predmet=anglictina#vyber-kurzu");
  assert.equal(ask("Kde jsou přijímačky?").links[0].path, "/kurzy/prijimacky#vyber-kurzu");
  assert.equal(ask("chci zmenit postavu").links[0].path, "/profil");
  assert.deepEqual(ask("Mám kód 123456").links.map(l => l.path), ["/hrat-spolecne", "/hrat-spolecne/nova"]);
  assert.deepEqual(ask("https://example.net/private").links.map(l => l.path), ["/hledat"]);
  assert.equal(ask("Kolik mám bodů?").progress, false);
  assert.equal(answerGuide("cs", { question: "Kolik mám XP?" }, home, true).progress, true);
});

test("questions can follow a prior turn, and another surprise picks a different route", () => {
  const who = ask("Kdo jsi?");
  assert.ok(who.prompts.includes("secret"));
  assert.equal(answerGuide("cs", { question: "Jo!" }, home, false, who).links[0].path, "/unikovky/observatory");
  const first = ask("Prekvap me");
  const another = answerGuide("cs", { prompt: "surprise" }, home, false, first);
  assert.notEqual(first.links[0].path, another.links[0].path);
});

test("every dialogue branch offers a next step in every locale", () => {
  const prompts: Prompt[] = ["who", "secret", "play", "learn", "dress", "earn", "surprise"];
  for (const locale of locales) for (const prompt of prompts) {
    const reply = answerGuide(locale, { prompt }, getGuideChoices(locale, "/" + locale, null, false), false);
    assert.ok(reply.text && reply.prompts.length);
    for (const link of reply.links) {
      assert.match(link.path, /^\/[a-z]/);
      assert.ok(link.name && link.description);
    }
  }
});
