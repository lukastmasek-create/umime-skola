import { expect, test } from "@playwright/test";

const pin = "051234";

async function setUp(page, locale, width, explanation = "Answer explanation") {
  let phase = "question";
  let index = 0;
  let choice = null;
  let sent = 0;
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((pin) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem(`live-player-${pin}`, JSON.stringify({ token: "fixture-player", name: "Ada" }));
  }, pin);
  await page.route(`**/api/live/rooms/${pin}/answer`, async (route) => {
    choice = route.request().postDataJSON().choice;
    sent += 1;
    await route.fulfill({ json: {} });
  });
  await page.route(`**/api/live/rooms/${pin}`, (route) => route.fulfill({
    json: {
      serverNow: Date.now(), pin, title: "Test lobby", mode: "QUIZ", status: phase === "reveal" ? "REVEAL" : "QUESTION", role: "player",
      settings: { seconds: 20, raceTarget: 5, durationMin: 5, lives: 3 },
      total: 2, endsAt: null, counts: { players: 2, answered: choice === null ? 0 : 1 }, leaderboard: [],
      question: {
        index, prompt: index ? "Next question" : "First question", options: ["Alpha", "Beta", "Gamma", "Delta"],
        startedAt: null, seconds: null, ...(phase === "reveal" ? { correctIndex: 0, explanation } : {}),
      },
      me: { id: "ada", name: "Ada", choice, answeredCurrent: choice !== null, correct: phase === "reveal" && choice === 0, score: 0, streak: 0, rank: 1, lastPoints: 100 },
    },
  }));
  await page.goto(`/${locale}/hrat-spolecne/${pin}`);
  const card = page.locator(".refresh-game-question");
  await expect(card.getByRole("heading", { name: "First question" })).toBeVisible();
  return {
    card, sent: () => sent,
    reveal: () => { phase = "reveal"; },
    next: () => { index += 1; choice = null; phase = "question"; },
  };
}

test("Czech mobile quiz updates the existing status after a keyboard answer and at reveal", async ({ page }) => {
  const { card, sent, reveal, next } = await setUp(page, "cs", 320);
  const status = card.getByRole("status");
  await expect(status).toBeAttached({ timeout: 3000 });
  await expect(status).toBeEmpty();
  await status.evaluate((node) => { window.liveQuizStatus = node; });
  const answer = card.getByRole("button", { name: "Alpha", exact: true });
  await answer.focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Odpověď odeslána, čekáme na ostatní…");
  await expect(answer).toBeDisabled();
  expect(sent()).toBe(1);
  expect((await status.boundingBox()).width).toBeLessThan(320);
  reveal();
  await expect(status).toContainText("Správně!");
  await expect(status).not.toContainText("Správná odpověď");
  await expect(status).toContainText("Answer explanation");
  expect(await status.evaluate((node) => node === window.liveQuizStatus)).toBe(true);
  next();
  await expect(card.getByRole("heading", { name: "Next question" })).toBeVisible();
  await expect(status).toBeEmpty();
  await expect(answer).toBeEnabled();
});

test("English desktop quiz announces timeout without an answer submission", async ({ page }) => {
  const { card, sent, reveal } = await setUp(page, "en", 1280);
  const status = card.getByRole("status");
  await expect(status).toBeAttached({ timeout: 3000 });
  await expect(status).toBeEmpty();
  reveal();
  await expect(status).toContainText("Time's up");
  await expect(status).toContainText("Correct answer: Alpha");
  expect(sent()).toBe(0);
});

test("Czech mobile quiz names the correct option after a wrong answer without an explanation", async ({ page }) => {
  const { card, sent, reveal } = await setUp(page, "cs", 320, "");
  const status = card.getByRole("status");
  await expect(status).toBeEmpty();
  await expect(card.locator('[data-answer-state="correct"]')).toHaveCount(0);
  const wrongAnswer = card.getByRole("button", { name: "Beta", exact: true });
  await wrongAnswer.focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Odpověď odeslána, čekáme na ostatní…");
  await expect(card.locator('[data-answer-state="correct"]')).toHaveCount(0);
  reveal();
  await expect(status).toContainText("Špatně");
  await expect(status).toContainText("Správná odpověď: Alpha");
  await expect(status).not.toContainText("Answer explanation");
  expect((await status.boundingBox()).width).toBeLessThan(320);
  expect(sent()).toBe(1);
});
