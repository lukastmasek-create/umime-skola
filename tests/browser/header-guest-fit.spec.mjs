import { test, expect } from "@playwright/test";

for (const locale of ["cs", "fr", "es", "ru", "uk"]) {
  test(`the ${locale} guest header keeps navigation and account actions on one row`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.setViewportSize({ width: 1199, height: 760 });
    await page.goto(`/${locale}/o-nas`);
    const header = page.locator(".site-header");
    const nav = header.locator(".header-primary-nav");
    const register = header.locator('a[href$="/registrace"]');
    await expect(register).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    for (const width of [360, 640, 831, 832, 861, 1024, 1200, 1280, 1440]) {
      await page.setViewportSize({ width, height: 760 });
      if (width >= 832) await expect(nav).toBeVisible();
      else await expect(nav).toBeHidden();

      // DOM order is also the visual and keyboard order, from the logo to the account.
      const bounds = await header.locator(".site-logo:visible, .chrome-header-action:visible").evaluateAll(els =>
        els.map(el => {
          const { left, right, top, height } = el.getBoundingClientRect();
          return { left, right, center: top + height / 2, height };
        })
      );
      let previousRight = 0;
      for (const box of bounds) {
        expect(box.left).toBeGreaterThanOrEqual(previousRight - 0.5);
        expect(box.right).toBeLessThanOrEqual(width + 0.5);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(Math.abs(box.center - bounds[0].center)).toBeLessThan(1);
        previousRight = box.right;
      }
    }

    await page.setViewportSize({ width: 861, height: 760 });
    const firstGroup = nav.getByRole("button").first();
    await firstGroup.focus();
    await page.keyboard.press("ArrowDown");
    await expect(firstGroup).toHaveAttribute("aria-expanded", "true");
    const group = page.locator(`#${await firstGroup.getAttribute("aria-controls")}`);
    await expect(group.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(firstGroup).toBeFocused();
  });
}
