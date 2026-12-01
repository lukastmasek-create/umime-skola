import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("homepage entrances, pointer hover, and keyboard and touch feedback stay usable", async ({ browser, page }) => {
  await page.goto("/cs");
  const hero = page.getByRole("heading", { level: 1 });
  await expect(hero).toHaveCSS("animation-name", "home-hero-arrive");
  const action = page.locator(".home-hero-action--gold");
  await action.hover();
  await expect.poll(() => action.evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("home-action-sheen");

  await page.locator("#hrat").scrollIntoViewIfNeeded();
  const tabs = page.locator(".home-game-tabs").getByRole("tab");
  const challenge = tabs.nth(1);
  await challenge.scrollIntoViewIfNeeded();
  await expect(challenge).toBeInViewport({ ratio: 1 });
  await challenge.focus();
  await challenge.press("Enter");
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".site-click-burst > i")).toHaveCount(6);
  await expect(page.getByRole("tabpanel").getByRole("listitem").first()).toHaveCSS("animation-name", "home-game-arrive");
  await expect(page.locator(".site-click-burst")).toHaveCount(0, { timeout: 2000 });

  const phone = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    await phone.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    const mobile = await phone.newPage();
    await mobile.goto("/cs");
    await mobile.locator("#hrat").scrollIntoViewIfNeeded();
    const together = mobile.locator(".home-game-tabs").getByRole("tab").nth(2);
    await together.tap();
    await expect(together).toHaveAttribute("aria-selected", "true");
    await expect(mobile.locator(".site-click-burst > i")).toHaveCount(6);
    const bounds = await mobile.locator(".home-hero-action, .home-dashboard-entry-link, .home-destination").evaluateAll(controls =>
      controls.every(el => {
        const { left, right } = el.getBoundingClientRect();
        return left >= 0 && right <= innerWidth;
      }),
    );
    expect(bounds).toBe(true);
  } finally {
    await phone.close();
  }
});

test("shared header feedback and both motion preferences apply on another route", async ({ page }) => {
  await page.goto("/cs/kontakt");
  const menu = page.locator(".site-header button[aria-controls=mobile-menu]");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".site-click-burst > i")).toHaveCount(6);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".site-click-burst")).toHaveCount(0);
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".site-click-burst")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.goto("/cs");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("animation-name", "none");
  await expect(page.locator(".home-hero-motes")).toBeHidden();
  await page.locator("#hrat").scrollIntoViewIfNeeded();
  const challenge = page.locator(".home-game-tabs").getByRole("tab").nth(1);
  await challenge.click();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel").getByRole("listitem").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".site-click-burst")).toHaveCount(0);
});
