import { test, expect } from "@playwright/test";

for (const [locale, width] of [["cs", 390], ["de", 390], ["en", 1280]]) {
  test(`daily quiz timers stay readable in ${locale} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);
    const play = page.locator("#home-tab-play");
    await play.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#home-tab-challenge")).toBeFocused();
    await page.locator("html").evaluate(el => { el.style.fontSize = "125%"; });

    const timers = page.locator(".home-destination-clock");
    await expect(timers).toHaveCount(2);
    for (const timer of await timers.all()) {
      await expect(timer.locator("span")).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
      await expect(timer).toHaveCSS("background-color", "rgb(7, 18, 38)");
      await expect(timer).toHaveCSS("flex-wrap", "wrap");
      await expect(timer).toHaveAttribute("aria-live", "off");
      const fits = await timer.evaluate(el => {
        const card = el.closest(".home-destination, .wm-feature");
        const bounds = el.getBoundingClientRect();
        const digits = el.querySelector("span").getBoundingClientRect();
        const outer = card.getBoundingClientRect();
        return bounds.left >= outer.left && bounds.right <= outer.right &&
          digits.left >= bounds.left && digits.right <= bounds.right;
      });
      expect(fits).toBe(true);
    }
  });
}

for (const [timezoneId, before, reset] of [
  ["Europe/Prague", "2026-12-03T23:59:58Z", "2026-12-04T00:00:00Z"],
  ["America/New_York", "2026-07-14T23:59:58Z", "2026-07-15T00:00:00Z"],
]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    test("both homepage timers follow the quiz's UTC reset", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.clock.setFixedTime(new Date(before));
      await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
      await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
      await page.goto("/cs");
      await page.locator("#home-tab-play").focus();
      await page.keyboard.press("ArrowRight");
      const digits = page.locator(".home-destination-clock > span");
      await expect(digits).toHaveText(["00:00:02", "00:00:02"]);
      await page.clock.setFixedTime(new Date(reset));
      await expect(digits).toHaveText(["24:00:00", "24:00:00"]);
    });
  });
}
