import { test, expect } from "@playwright/test";

for (const size of ["medium", "large"]) {
  test(`Spanish game library and fullscreen stay reachable with ${size} text`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((preset) => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      if (preset === "large") localStorage.setItem("fontSize", preset);
    }, size);
    await page.goto("/es/hrat-spolecne");
    const nav = page.getByRole("navigation", { name: "Biblioteca de juegos" });
    const control = page.getByRole("button", { name: /Pantalla completa/ });
    await expect(nav.getByRole("link")).toHaveCount(3);
    await expect(nav.locator('a[aria-current="page"]')).toHaveAttribute("href", "/es/hrat-spolecne");
    await expect(control).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [390, 1087, 1088, 1100, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const b = await control.boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(width);
      for (const link of await nav.getByRole("link").all()) {
        const a = await link.boundingBox();
        const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        expect(overlapX <= 0 || overlapY <= 0, `navigation overlap at ${width}px`).toBe(true);
        await link.click({ trial: true });
      }
      await control.click({ trial: true });
    }
    await page.setViewportSize({ width: 1088, height: 900 });
    const lastLink = nav.getByRole("link").last();
    await lastLink.focus();
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
    await lastLink.click();
    await expect(page).toHaveURL(/\/es\/unikovky$/);
  });
}

test("fullscreen fallback still enters and exits with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1088, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    Object.defineProperty(Element.prototype, "requestFullscreen", { value: undefined, configurable: true });
  });
  await page.goto("/es/hrat-spolecne");
  await page.getByRole("button", { name: /Pantalla completa/ }).click();
  await expect(page.locator(".fs-frame")).toHaveClass(/is-fs-fallback/);
  await expect(page.getByRole("button", { name: /Salir de pantalla completa/ })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Pantalla completa/ })).toHaveAttribute("aria-pressed", "false");
});

test("native fullscreen still enters and exits", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/es/hrat-spolecne");
  await page.getByRole("button", { name: /Pantalla completa/ }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains("fs-frame"))).toBe(true);
  await page.getByRole("button", { name: /Salir de pantalla completa/ }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
});
