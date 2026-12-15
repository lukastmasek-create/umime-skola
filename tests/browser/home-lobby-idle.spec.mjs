import { expect, test } from "@playwright/test";

test("the map reacts to a choice and respects both motion settings", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");

  const panel = page.locator(".home-games").getByRole("tabpanel");
  const art = panel.locator(".wm-art img");
  const stops = panel.getByRole("button");
  const shortcutClock = page.locator(".home-game-shortcuts .home-destination-clock > span");
  await expect(shortcutClock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(art).toHaveCSS("animation-name", "none");

  await stops.nth(1).focus();
  await page.keyboard.press("Space");
  await expect(stops.nth(1)).toBeFocused();
  await expect(stops.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByRole("link")).toHaveAttribute("href", "/cs/stale-hry/mesto");
  await expect(art).toHaveCSS("animation-name", "wm-arrive");
  await expect(stops.nth(1).locator(".wm-squirrel")).toHaveCSS("animation-name", "wm-hop");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art).toHaveCSS("animation-name", "none");
  await expect(stops.nth(1).locator(".wm-squirrel")).toHaveCSS("animation-name", "none");
  await expect(stops.nth(1)).toHaveAttribute("aria-pressed", "true");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(shortcutClock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await stops.nth(1).click();
  await expect(art).toHaveCSS("animation-name", "none");
  await expect(stops.nth(1).locator(".wm-squirrel")).toHaveCSS("animation-name", "none");
});
