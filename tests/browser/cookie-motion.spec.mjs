import { test, expect } from "@playwright/test";

test("the cookie notice pauses the blurred page until dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/cs");

  const dialog = page.getByRole("dialog", { name: /Malé cookies/ });
  const headline = page.locator(".home-hero-title .hero-w").first();
  await expect(dialog).toBeVisible();
  await expect(headline).toHaveCSS("animation-play-state", "paused");
  await expect(dialog).toHaveCSS("animation-play-state", "running");

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(headline).toHaveCSS("animation-play-state", "running");
});

for (const [mode, width] of [["system", 390], ["site", 1280]]) {
  test(`the cookie notice respects ${mode} reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: mode === "system" ? "reduce" : "no-preference" });
    if (mode === "site") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    await page.goto("/cs");
    if (mode === "site") await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    const dialog = page.getByRole("dialog", { name: /Malé cookies/ });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("animation-name", "none");
    const primary = dialog.getByRole("button", { name: /Rozumím, jdeme hrát/ });
    await expect(primary).toHaveCSS("transition-property", "none");
    await primary.scrollIntoViewIfNeeded();
    const box = await primary.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(primary).toHaveCSS("transform", "none");
    await page.mouse.up();
    await expect(dialog).not.toBeVisible();
  });
}
