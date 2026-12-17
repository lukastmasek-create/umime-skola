import { expect, test } from "@playwright/test";

test("the illustrated cards respect both motion settings", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");

  const city = page.getByRole("tabpanel").getByRole("link").nth(1);
  const art = city.locator(".play-scene-art img");
  const clip = city.locator("video");
  const clock = page.locator(".home-game-shortcuts .home-destination-clock > span");
  await expect(clock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(art).toHaveCSS("animation-name", "none");
  await expect(art).toHaveCSS("scale", "none");
  await city.hover();
  await expect(clip).toHaveAttribute("src", "/home/lobby/city-motion.mp4");
  await expect(art).toHaveCSS("scale", "1.06");
  await expect(city).toHaveCSS("translate", "0px -3px");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(clip).toHaveJSProperty("paused", true);
  await expect(clip).toBeHidden();
  await expect(art).toHaveCSS("scale", "none");
  await expect(city).toHaveCSS("translate", "none");
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(clock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await city.hover();
  await expect(clip).not.toHaveAttribute("src");
  await expect(art).toHaveCSS("scale", "none");
  await expect(city).toHaveCSS("translate", "none");
});

test("an onscreen panorama plays once, can replay, and pauses offscreen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const clips = page.locator("#home-panel-play video");
  await expect(clips).toHaveCount(4);
  await expect(page.locator("#home-panel-play video[src]")).toHaveCount(0);
  const farm = page.getByRole("link", { name: "Farma", exact: true });
  const clip = farm.locator("video");
  await farm.scrollIntoViewIfNeeded();
  await expect(clip).toHaveAttribute("data-playing", "");
  await expect(clip).toHaveJSProperty("loop", false);
  await expect(clip).toHaveJSProperty("muted", true);
  await expect(clip).toHaveJSProperty("ended", true, { timeout: 8000 });
  await expect(clip).not.toHaveAttribute("data-playing");
  await farm.hover();
  await expect(clip).toHaveAttribute("data-playing", "");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(clip).toHaveJSProperty("paused", true);
  await expect(clip).not.toHaveAttribute("data-playing");
});
