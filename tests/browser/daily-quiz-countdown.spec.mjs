import { expect, test } from "@playwright/test";

const state = {
  loggedIn: true, date: "2026-12-10", started: false, finished: false, questions: [], answers: [],
  score: 0, points: 0, streak: 0, bestStreak: 0, xp: 0, config: null,
  timedSeconds: 20, msLeft: null, seconds: 0, msToNext: 120_000, top: [], rank: null,
};
const start = new Date("2026-12-10T23:58:00Z");
const nextDay = new Date("2026-12-11T00:00:00Z");

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.clock.install({ time: new Date(start.getTime() - 60_000) });
  await page.clock.pauseAt(start);
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
});

test("Czech mobile setup updates the reset time without losing a selection", async ({ page }) => {
  let reads = 0;
  let writes = 0;
  await page.route("**/api/denni-kviz", (route) => {
    if (route.request().method() === "GET") reads++;
    else writes++;
    return route.fulfill({ json: state });
  });
  await page.goto("/cs/denni-kviz");
  await expect(page.getByText("Nový kvíz bude za 0 h 2 min.")).toBeVisible();
  const difficulty = page.getByRole("radio", { name: "2 – Lehčí" });
  await difficulty.press("Space");
  await page.clock.runFor(60_000);
  await expect(page.getByText("Nový kvíz bude za 0 h 1 min.")).toBeVisible({ timeout: 1_500 });
  await expect(difficulty).toBeFocused();
  await expect(difficulty).toBeChecked();
  expect([reads, writes]).toEqual([1, 0]);
});

test("a finished quiz wakes across midnight and offers keyboard access to the new day", async ({ page }) => {
  let reads = 0;
  let writes = 0;
  await page.route("**/api/denni-kviz", (route) => {
    if (route.request().method() !== "GET") writes++;
    else reads++;
    return route.fulfill({ json: reads === 1
      ? { ...state, started: true, finished: true, score: 7 }
      : { ...state, date: "2026-12-11", msToNext: 86_400_000 } });
  });
  await page.goto("/en/denni-kviz");
  await expect(page.getByText("A new quiz in 0 h 2 min.")).toBeVisible();
  await page.clock.setSystemTime(nextDay);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const fresh = page.getByRole("link", { name: "Open the new quiz" });
  await expect(fresh).toBeVisible({ timeout: 1_500 });
  const box = await fresh.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect([reads, writes]).toEqual([1, 0]);
  await fresh.press("Enter");
  await expect(page.getByRole("button", { name: "Start the quiz" })).toBeVisible();
  await expect(fresh).toHaveCount(0);
  expect([reads, writes]).toEqual([2, 0]);
});
