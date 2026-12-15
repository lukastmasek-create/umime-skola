import { test, expect } from "@playwright/test";

async function openMenu(page, width, preference = "normal") {
  await page.setViewportSize({ width, height: 760 });
  await page.emulateMedia({ reducedMotion: preference === "system" ? "reduce" : "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/o-nas");
  const trigger = page.locator('button[aria-controls="mobile-menu"]');
  await trigger.focus();
  if (preference === "site") {
    await page.evaluate(() => { document.documentElement.dataset.motion = "off"; });
  }
  await page.keyboard.press("Enter");
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  return {
    trigger,
    menu,
    icon: menu.locator(".menu-card-icon .nav-ico:visible").first(),
    search: page.locator(".site-search-link > svg"),
  };
}

for (const width of [390, 1600]) {
  test(`hamburger unrolls without masking keyboard focus at ${width}px`, async ({ page }) => {
    const { trigger, menu, icon, search } = await openMenu(page, width);
    await expect(menu).toHaveCSS("animation-name", "chrome-menu-unroll");
    await expect(menu).toHaveCSS("animation-duration", "0.42s");
    await expect(icon).toHaveCSS("animation-iteration-count", "infinite");
    await expect(search).toHaveCSS("animation-name", "chrome-icon-drift");

    await page.keyboard.press("Tab");
    await expect(menu.locator(".menu-card-trigger:visible").first()).toBeFocused();
    await expect(menu).toHaveCSS("clip-path", "none");
    await expect(icon).toHaveCSS("animation-play-state", "paused");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(menu).toHaveCount(0);
  });
}

for (const preference of ["site", "system"]) {
  test(`the ${preference} motion preference disables header and menu movement`, async ({ page }) => {
    const { trigger, menu, icon, search } = await openMenu(page, 390, preference);
    for (const element of [menu, icon, search, trigger.locator("svg")]) {
      await expect(element).toHaveCSS("animation-name", "none");
    }
  });
}
