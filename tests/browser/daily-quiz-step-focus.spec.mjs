import { expect, test } from "@playwright/test";

const questions = [
  { id: "q1", prompt: "Fixture question one", options: ["Alpha", "Beta", "Gamma", "Delta"] },
  { id: "q2", prompt: "Fixture question two", options: ["One", "Two", "Three", "Four"] },
];
const setup = {
  loggedIn: true, started: false, finished: false, questions: [], answers: [],
  score: 0, points: 0, streak: 0, bestStreak: 0, xp: 0, config: null,
  timedSeconds: 20, msLeft: null, seconds: 0, msToNext: 120_000, top: [], rank: null,
};
const active = {
  ...setup, started: true, questions, config: { subject: null, difficulty: 3, timed: false },
};
const feedback = {
  correct: true, correctIndex: 0, timedOut: false, explanation: "", gainedXp: 0, gainedPoints: 0,
  totalPoints: 0, totalXp: 0, bestStreak: 2, flawless: false, seconds: 6, top: [], rank: null,
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
});

test("Czech mobile quiz moves keyboard focus to the next question and score", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const writes = [];
  await page.route("**/api/denni-kviz", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: setup });
    const body = route.request().postDataJSON();
    writes.push(body);
    if (body.action === "start") return route.fulfill({ json: active });
    const last = body.id === "q2";
    return route.fulfill({ json: { ...feedback, finished: last, score: last ? 2 : 1, streak: last ? 2 : 1 } });
  });
  await page.goto("/cs/denni-kviz");
  await page.getByRole("button", { name: "Začít kvíz", exact: true }).press("Enter");
  await expect(page.getByText("Fixture question one", { exact: true })).toBeFocused({ timeout: 3500 });
  await expect(page.getByRole("heading", { name: "Fixture question one" })).toHaveAttribute("tabindex", "-1");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Alpha/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Další otázka", exact: true }).press("Enter");
  const second = page.getByRole("heading", { name: "Fixture question two" });
  await expect(second).toBeFocused();
  await expect(second).toBeInViewport();
  await expect(second).toHaveCSS("outline-style", "solid");
  const header = await page.locator("header.site-header").boundingBox();
  expect((await second.boundingBox()).y).toBeGreaterThanOrEqual((header?.y ?? 0) + (header?.height ?? 0));
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /One/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Zobrazit výsledek", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "Skóre: 2 / 10" })).toBeFocused();
  expect(writes).toEqual([{ action: "start", subject: null, difficulty: 3, timed: false }, { id: "q1", choice: 0 }, { id: "q2", choice: 0 }]);
});

test("loading an English in-progress quiz does not steal focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route("**/api/denni-kviz", (route) => route.fulfill({ json: active }));
  await page.goto("/en/denni-kviz");
  const current = page.getByText("Fixture question one", { exact: true });
  await expect(current).toBeVisible();
  await expect(current).not.toBeFocused();
});
