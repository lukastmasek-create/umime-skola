import { expect, test } from "@playwright/test";

test("the illustrated cards stay still at rest and respect both motion settings", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");

  const city = page.getByRole("tabpanel").getByRole("link").nth(1);
  const art = city.locator(".play-scene-art svg:last-child");
  const clock = page.locator(".home-game-shortcuts .home-destination-clock > span");
  await expect(clock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(art).toHaveCSS("animation-name", "none");
  await expect(art).toHaveCSS("scale", "none");
  await city.hover();
  await expect(art).toHaveCSS("scale", "1.06");
  await expect(city).toHaveCSS("translate", "0px -3px");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art).toHaveCSS("scale", "none");
  await expect(city).toHaveCSS("translate", "none");
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(clock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await city.hover();
  await expect(art).toHaveCSS("scale", "none");
  await expect(city).toHaveCSS("translate", "none");
});
