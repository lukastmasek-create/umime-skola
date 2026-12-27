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

for (const [locale, width, height] of [["cs", 320, 76], ["fr", 832, 76], ["en", 1440, 108]]) {
  test(`the celestial header fits at ${width}px and stays on the homepage`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}`);
    const header = page.locator("header.site-header");
    await expect(header.locator('a[href$="/prihlaseni"]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(header).toHaveCSS("background-image", /heaven\.webp/);
    await expect(header.locator(".site-header-in")).toHaveCSS("min-height", `${height}px`);
    await expect(page.locator(".home-landscape")).toHaveCSS("--home-header-height", `${height}px`);
    expect(await header.evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("none");
    const keys = header.locator(".site-logo:visible, .chrome-header-action:visible");
    const rects = await keys.evaluateAll(els => els.map(el => el.getBoundingClientRect().toJSON()));
    for (const [i, rect] of rects.entries()) {
      expect(rect.left).toBeGreaterThanOrEqual((rects[i - 1]?.right ?? 0) - .5);
      expect(rect.right).toBeLessThanOrEqual(width + .5);
      expect(rect.height).toBeGreaterThanOrEqual(44);
    }

    const trigger = header.locator('[aria-controls="mobile-menu"]');
    await trigger.press("Enter");
    const menu = header.locator("#mobile-menu");
    await expect(menu).toHaveCSS("background-image", /heaven\.webp/);
    await page.keyboard.press("Tab");
    await expect(menu.locator(".menu-card-trigger:visible").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();

    await page.locator(".sf-about").click();
    await expect(header).toHaveCSS("background-image", /header-mountains/);
    await header.locator(".site-logo").click();
    await expect(header).toHaveCSS("background-image", /heaven\.webp/);
  });
}

test("zoom keeps the JPZ account controls and primary menu reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/kurzy/prijimacky");
  const header = page.locator(".site-header");
  await expect(header.locator(".header-register")).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.zoom = "2";
  });
  await expect(header.locator(".header-primary-nav")).toBeHidden();
  await expect(header.locator(".header-register")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  const trigger = header.locator('[aria-controls="mobile-menu"]');
  await trigger.press("Enter");
  await expect(header.locator("#mobile-menu .header-primary-group").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.evaluate(() => { document.documentElement.style.zoom = ""; });
  await expect(header.locator(".header-primary-nav")).toBeVisible();
});
