import { expect, test } from "@playwright/test";

async function setUp(page, { hour, minute, fails }) {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(2026, 11, 4, hour, minute) });
  await page.addInitScript((fails) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:remind", "1");
    window.streakNotificationAttempts = 0;
    window.Notification = class {
      static permission = "granted";
      constructor() {
        window.streakNotificationAttempts++;
        if (fails) throw new TypeError("Notification constructor unsupported");
      }
    };
  }, fails);
  await page.route("**/api/denni-vyzvy", (route) => route.fulfill({
    json: { loggedIn: true, streak: { current: 3, atRisk: true } },
  }));
  await page.goto("/cs");
}

test("a tab already open at 16:00 shows the evening streak reminder", async ({ page }) => {
  await setUp(page, { hour: 15, minute: 59, fails: false });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  const banner = page.locator(".streak-nudge");
  await expect(banner).toHaveCount(0);
  await page.clock.fastForward(61_000);
  await expect(banner.getByText(/3denní série/)).toBeVisible();
  expect(await page.evaluate(() => window.streakNotificationAttempts)).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem("umime:notified"))).toBe("2026-12-04");
  await page.reload();
  await expect(banner.getByText(/3denní série/)).toBeVisible();
  expect(await page.evaluate(() => window.streakNotificationAttempts)).toBe(0);
});

test("a browser notification failure leaves the banner and does not record delivery", async ({ page }) => {
  await setUp(page, { hour: 20, minute: 0, fails: true });
  const banner = page.locator(".streak-nudge");
  await expect(banner.getByRole("link", { name: "Pokračovat" })).toBeVisible();
  expect(await page.evaluate(() => window.streakNotificationAttempts)).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem("umime:notified"))).toBeNull();
  await page.reload();
  await expect(banner.getByRole("link", { name: "Pokračovat" })).toBeVisible();
  expect(await page.evaluate(() => window.streakNotificationAttempts)).toBe(1);
});
