import { expect, test } from "@playwright/test";

const questions = [
  { id: "q1", prompt: "Fixture question one", options: ["Alpha", "Beta", "Gamma", "Delta"] },
  { id: "q2", prompt: "Fixture question two", options: ["One", "Two", "Three", "Four"] },
];
const setup = {
  loggedIn: true, started: false, finished: false, questions: [], answers: [],
  score: 0, points: 0, streak: 0, bestStreak: 0, xp: 0, config: null,
  timedSeconds: 20, msLeft: null, seconds: 0, msToNext: 60_000, top: [], rank: null,
};

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
});

test("Czech mobile retry recovers an unavailable quiz", async ({ page }) => {
  let reads = 0;
  await page.route("**/api/denni-kviz", (route) => {
    reads++;
    return reads === 1 ? route.fulfill({ status: 503, json: { error: "unavailable" } }) : route.fulfill({ json: setup });
  });
  await page.goto("/cs/denni-kviz");
  await expect(page.getByRole("alert").filter({ hasText: "Kvíz se nepodařilo načíst" })).toBeVisible();
  const retry = page.getByRole("link", { name: "Zkusit znovu" });
  await expect(retry).toHaveAttribute("href", "/cs/denni-kviz");
  const box = await retry.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  await retry.focus();
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Nastav si dnešní kvíz")).toBeVisible();
  await expect(retry).toHaveCount(0);
  expect(reads).toBe(2);
});

test("after a lost answer response, retry resumes saved progress without reposting", async ({ page }) => {
  let reads = 0;
  let writes = 0;
  await page.route("**/api/denni-kviz", (route) => {
    if (route.request().method() === "POST") {
      writes++;
      expect(route.request().postDataJSON()).toEqual({ id: "q1", choice: 0 });
      return route.abort("connectionreset");
    }
    reads++;
    return route.fulfill({ json: {
      ...setup, started: true, questions, config: { subject: null, difficulty: 3, timed: false },
      answers: writes ? [{ id: "q1", choice: 0, correct: true }] : [],
      points: writes ? 3 : 0, score: writes ? 1 : 0,
    } });
  });
  await page.goto("/en/denni-kviz");
  await expect(page.getByText("Fixture question one")).toBeVisible();
  await page.getByRole("button", { name: /Alpha/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Could not load the quiz" })).toBeVisible();
  await page.getByRole("link", { name: "Try again" }).press("Enter");
  await expect(page.getByText("Fixture question two")).toBeVisible();
  await expect(page.locator(".refresh-game-hud").getByText("1 / 10", { exact: false })).toBeVisible();
  expect([reads, writes]).toEqual([2, 1]);
});

test("an unavailable ranking does not block setup or invent an empty ranking", async ({ page }) => {
  await page.route("**/api/denni-kviz", route => route.fulfill({
    json: { ...setup, boardUnavailable: true, players: null },
  }));
  await page.goto("/cs/denni-kviz");
  await expect(page.getByRole("button", { name: "Začít kvíz", exact: true })).toBeVisible();
  await expect(page.locator(".practice-board")).toHaveCount(0);
  await expect(page.getByText("Zatím nikdo nehrál. Buď první!")).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: "Kvíz se nepodařilo načíst" })).toHaveCount(0);
});
