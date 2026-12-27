import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", title: null,
  points: 20, school: null, unlocks: [], level: 1, xp: 20, percent: 10,
  neededForNext: 200, intoLevel: 20,
};
const day = "2026-07-14";
const nextDay = "2026-07-15";
const beforeReset = new Date(day + "T23:59:50Z");
const afterReset = new Date(nextDay + "T00:00:01Z");
const finished = { loggedIn: true, date: day, started: true, finished: true, score: 8, points: 12, msToNext: 10_000 };

async function prepare(page, signedIn = true) {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: signedIn ? account : { loggedIn: false } }));
}

test.use({ timezoneId: "Europe/Prague" });

test("the finished card shows the result without a frozen timer and drops it at reset", async ({ page }) => {
  await page.clock.install({ time: beforeReset });
  await page.clock.pauseAt(new Date(beforeReset.getTime() + 100));
  await prepare(page);
  let reads = 0;
  await page.route("**/api/denni-kviz", (route) => {
    reads++;
    return route.fulfill({
      json: reads === 1 ? finished : { ...finished, date: nextDay, started: false, finished: false },
    });
  });
  await page.goto("/cs");
  const card = page.locator(".home-daily-card");
  await expect(card).toContainText("Dnes máš 8 / 10 a 12 bodů.");
  await expect(card).not.toContainText("Nový kvíz za");
  const link = card.getByRole("link", { name: "Žebříček" });
  await expect(link).toHaveAttribute("href", "/cs/denni-kviz");
  await link.focus();
  await expect(link).toBeFocused();
  await page.locator("#home-tab-play").focus();
  await page.clock.fastForward(11_000);
  await expect(card).toHaveCount(0);
  await expect.poll(() => reads).toBe(2);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#home-tab-challenge")).toBeFocused();
  await expect(page.locator(".home-destination-clock").first()).toBeVisible();
});

test("restoring a slept or back-cached page refreshes the personal quiz once", async ({ page }) => {
  await page.clock.setFixedTime(beforeReset);
  await prepare(page);
  let reads = 0;
  await page.route("**/api/denni-kviz", (route) => {
    reads++;
    return route.fulfill({
      json: reads === 1 ? finished : { ...finished, date: nextDay, finished: false },
    });
  });
  await page.goto("/en");
  const card = page.locator(".home-daily-card");
  await expect(card).toContainText("Today: 8 / 10 and 12 points.");
  await page.clock.setFixedTime(afterReset);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(card).toContainText("You have one in progress, finish it!");
  await expect(card.getByRole("link", { name: "Play Daily quiz", exact: true })).toHaveAttribute("href", "/en/denni-kviz");
  expect(reads).toBe(2);
});

test("a response for yesterday cannot appear as today's result", async ({ page }) => {
  await page.clock.setFixedTime(afterReset);
  await prepare(page);
  await page.route("**/api/denni-kviz", route => route.fulfill({ json: finished }));
  const response = page.waitForResponse("**/api/denni-kviz");
  await page.goto("/en");
  await response;
  await expect(page.locator(".home-daily-card")).toHaveCount(0);
});

test("returning to the homepage retries a failed status read only once", async ({ page }) => {
  await page.clock.setFixedTime(beforeReset);
  await prepare(page);
  let reads = 0;
  let finishRetry;
  const retryResponse = new Promise((resolve) => { finishRetry = resolve; });
  await page.route("**/api/denni-kviz", async (route) => {
    reads++;
    if (reads === 1) return route.fulfill({ status: 503, json: {} });
    await retryResponse;
    return route.fulfill({ json: finished });
  });
  const firstFailure = page.waitForResponse((response) =>
    response.url().endsWith("/api/denni-kviz") && response.status() === 503,
  );
  await page.goto("/cs");
  await (await firstFailure).finished();
  const card = page.locator(".home-daily-card");
  await expect(card).toHaveCount(0);

  const returnToPage = () => page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("online"));
  });
  try {
    await expect.poll(async () => {
      await returnToPage();
      return reads;
    }).toBe(2);
    await returnToPage();
    finishRetry();
    await expect(card).toContainText("Dnes máš 8 / 10 a 12 bodů.");
    await returnToPage();
    expect(reads).toBe(2);
  } finally {
    finishRetry();
  }
});
