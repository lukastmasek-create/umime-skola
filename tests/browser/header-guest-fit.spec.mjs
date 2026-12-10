import { test, expect } from "@playwright/test";

for (const locale of ["cs", "fr", "es", "ru", "uk"]) {
  test(`the ${locale} guest header stays in view at both desktop breakpoints`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.setViewportSize({ width: 1199, height: 760 });
    await page.goto(`/${locale}/o-nas`);
    const header = page.locator(".site-header");
    const nav = header.locator(".header-primary-nav");
    const menu = header.locator('button[aria-controls="mobile-menu"]');
    const register = header.locator('a[href$="/registrace"]');
    await expect(register).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    for (const width of [1199, 1200, 1279, 1280, 1366, 1440]) {
      await page.setViewportSize({ width, height: 760 });
      if (width >= 1200) await expect(nav).toBeVisible();
      else await expect(nav).toBeHidden();
      const bounds = await header.locator('.site-logo, .header-primary-nav button, .site-header-in > div:last-child :is(a, button)').evaluateAll(els => els.filter(el => el.getClientRects().length > 0).map(el => {
        const { left, right } = el.getBoundingClientRect();
        return { left, right, href: el.getAttribute("href"), name: el.getAttribute("aria-label") ?? el.textContent.trim() };
      }));
      for (const { left, right, name, href } of bounds) {
        expect(left, `${width}px: ${name || href}`).toBeGreaterThanOrEqual(0);
        expect(right, `${width}px: ${name || href}`).toBeLessThanOrEqual(width + 0.5);
      }
      if (width >= 1280) {
        const menuBox = await menu.boundingBox();
        expect(menuBox.height).toBeGreaterThanOrEqual(44);
        const sizes = await header.locator(".chrome-header-action:visible").evaluateAll(controls =>
          controls.map(control => {
            const { width, height } = control.getBoundingClientRect();
            return { width, height };
          })
        );
        for (const size of sizes) {
          expect(Math.abs(size.width - menuBox.width)).toBeLessThan(1);
          expect(Math.abs(size.height - menuBox.height)).toBeLessThan(1);
        }
      }
    }

    await page.setViewportSize({ width: 1200, height: 760 });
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
