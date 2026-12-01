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
        const card = el.closest(".home-destination");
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
