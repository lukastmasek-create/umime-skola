import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("theme preview cards are one Tab stop with arrow-key selection and persistence", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/nastaveni");
  const grid = page.locator(".settings-theme-grid");
  const light = grid.getByRole("radio", { name: "Light" });
  const dark = grid.getByRole("radio", { name: "Dark" });
  const system = grid.getByRole("radio", { name: "System" });
  const html = page.locator("html");
  await expect(system).toBeChecked();
  await system.focus();
  await page.keyboard.press("ArrowRight");
  await expect(light).toBeFocused({ timeout: 3500 });
  await expect(light).toBeChecked();
  await expect(html).toHaveAttribute("data-theme", "light");
  const focusedCard = light.locator("..");
  await expect(focusedCard).toHaveCSS("outline-width", "3px");
  await expect(focusedCard).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowRight");
  await expect(dark).toBeFocused();
  await expect(dark).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(grid.locator(":focus")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(dark).toBeFocused();
  await page.reload();
  await expect(dark).toBeChecked();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await dark.focus();
  await page.keyboard.press("ArrowRight");
  await expect(system).toBeChecked();
  await expect(html).not.toHaveAttribute("data-theme");
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 900 } });

  test("Czech mobile theme artwork is a full-size tap target", async ({ page }) => {
    await page.goto("/cs/nastaveni");
    const grid = page.locator(".settings-theme-grid");
    const dark = grid.getByRole("radio", { name: "Tmavý" });
    const system = grid.getByRole("radio", { name: "Podle systému" });
    const darkCard = grid.locator(".settings-preview").filter({ hasText: "Tmavý" });
    await expect(system).toBeChecked();
    const box = await darkCard.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await darkCard.tap({ position: { x: 30, y: 30 } });
    await expect(dark).toBeChecked();
    await expect(system).not.toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
