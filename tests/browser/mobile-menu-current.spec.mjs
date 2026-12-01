import { test, expect } from "@playwright/test";

test("the mobile menu opens the section for the current page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/o-nas");
  const trigger = page.locator('button[aria-controls="mobile-menu"]');
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.locator("#mobile-menu");
  const section = menu.locator('button[aria-controls="menu-group-settings"]');
  await expect(section).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("link", { name: "O nás", exact: true })).toHaveAttribute("aria-current", "page");
  await section.click();
  await expect(section).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});
