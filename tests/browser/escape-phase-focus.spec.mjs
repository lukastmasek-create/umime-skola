import { expect, test } from "@playwright/test";

test("escape room focus follows the keyboard into play, timeout and replay", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.clock.install();
  await page.goto("/cs/unikovky/observatory");

  const heading = page.locator(".escape-voxel-game .escape-phase-heading");
  const start = page.locator(".escape-voxel-mode").first();
  await expect(heading).toHaveText("Vyber režim");
  await expect(heading).not.toBeFocused();
  await start.press("Enter");
  await expect(heading).toContainText("Hvězdárna");
  await expect(heading).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".escape-room-hud button")).toBeFocused();

  const [minutes, seconds] = (await page.locator(".escape-room-hud .tabular-nums").first().innerText())
    .split(":").map(Number);
  await page.clock.runFor((minutes * 60 + seconds + 1) * 1000);
  await expect(page.locator(".game-result .escape-phase-heading")).toBeFocused();
  await page.locator(".game-result-actions button").press("Enter");
  await expect(heading).toHaveText("Vyber režim");
  await expect(heading).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(start).toBeFocused();
});
