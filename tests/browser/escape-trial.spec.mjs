import { test, expect } from "@playwright/test";

test("Kuchyně: zkouška vah se dá vrátit i zopakovat bez potvrzení", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cs/unikovky/kitchen");
  await page.locator(".escape-voxel-mode").last().click();
  const opener = page.locator(".escape-voxel-hotspot").first();
  await opener.press("Enter");
  const modal = page.locator('.escape-voxel-dialog[data-device="balance"]');
  const weights = modal.locator(".escape-weight");
  const log = modal.locator(".escape-trial-readout");
  const buttons = modal.locator(".escape-trial-buttons button");
  await weights.nth(0).press("Enter");
  await weights.nth(2).press("Enter");
  await expect(log).toContainText("250 + 50 = 300");
  await buttons.nth(0).press("Enter");
  await expect(weights.nth(2)).toHaveAttribute("aria-pressed", "false");
  await buttons.nth(1).press("Enter");
  await expect(log).toContainText("250 + 50 = 300");
  await buttons.nth(2).click();
  await expect(log.locator("b")).toHaveText("0");
  await expect(modal.locator(".escape-board-actions .btn-bouncy")).toBeDisabled();
  await expect(modal.locator(".escape-trial-beam")).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});
