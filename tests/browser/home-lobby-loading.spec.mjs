import { test, expect } from "@playwright/test";

test("the pre-hydration lobby placeholder is static and has no fake controls", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  try {
    await page.goto("/cs");
    const loading = page.locator(".home-lobby-loading");
    await expect(loading.getByText("Načítáme hry…", { exact: true })).toBeVisible();
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(loading.locator("a, button, [role=tab]")).toHaveCount(0);
    await expect(loading.locator(".home-lobby-skeleton")).toHaveCount(8);
    await expect(loading.locator(".home-lobby-skeleton").first()).toHaveCSS("animation-name", "none");
  } finally {
    await page.close();
  }
});

test("the placeholder is replaced by the real lobby after scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/en");
  await page.locator("#hrat").scrollIntoViewIfNeeded();
  await expect(page.locator("#home-tab-play")).toBeVisible();
  await expect(page.locator(".home-lobby-loading")).toHaveCount(0);
  await expect(page.locator("#home-panel-play a")).toHaveCount(4);
});
