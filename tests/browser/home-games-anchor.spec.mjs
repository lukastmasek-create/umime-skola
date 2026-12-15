import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", points: 20,
  school: null, level: 1, xp: 20, percent: 10, neededForNext: 200, intoLevel: 20,
};

test("the dashboard Games shortcut lands at the lobby below the signed-in panels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2026-12-04T12:00:00Z"));
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: account }));
  await page.route("**/api/advent", route => route.fulfill({ json: { active: true, today: 4, opened: [] } }));
  await page.goto("/cs/prehled");
  const games = page.locator('.dash-card[data-tone="games"] > .dash-card-link');
  await games.press("Enter");
  await expect(page).toHaveURL(/\/cs#hrat$/);
  await expect(page.locator(".home-advent")).toBeVisible();
  const heading = page.getByRole("heading", { name: "Co dnes zahrajeme?" });
  await expect(heading).toBeInViewport({ ratio: 1, timeout: 5000 });
  const header = page.locator(".site-header");
  expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual((await header.boundingBox()).height);
  await expect(heading).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tab", { name: "Hry" })).toBeFocused();
});

test("the existing Games fragment reaches the lobby without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 700 }, reducedMotion: "reduce" });
  try {
    await page.goto("/en#hrat");
    const lobby = page.locator(".home-games");
    const heading = lobby.getByRole("heading", { level: 2, name: "What shall we play today?" });
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(heading).toHaveAttribute("id", "hrat");
    await expect(lobby.getByRole("tabpanel").locator(".wm-stops").getByRole("link")).toHaveCount(4);
  } finally {
    await page.close();
  }
});

test("late panels do not pull the visitor back after they move away", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2026-12-04T12:00:00Z"));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: account }));
  let release;
  const wait = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/advent", async route => {
    await wait;
    return route.fulfill({ json: { active: true, today: 4, opened: [] } });
  });
  await page.goto("/cs#hrat");
  const heading = page.getByRole("heading", { name: "Co dnes zahrajeme?" });
  try {
    await expect(heading).toBeFocused();
    await page.keyboard.press("Home");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  } finally {
    release();
  }
  await expect(page.locator(".home-advent")).toBeVisible();
  await expect(heading).not.toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
