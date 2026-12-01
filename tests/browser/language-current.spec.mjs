import { test, expect } from "@playwright/test";

for (const [locale, name, width] of [["cs", "Čeština", 390], ["en", "English", 1280]]) {
  test(`the ${locale} language picker marks only the current language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);

    const trigger = page.locator('button[aria-controls="language-menu"]');
    if (width < 640) await trigger.click();
    else {
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
    }
    const menu = page.locator("#language-menu");
    const current = menu.getByRole("link", { name, exact: true });
    await expect(current).toHaveAttribute("aria-current", "true");
    await expect(menu.locator('[aria-current="true"]')).toHaveCount(1);
    await expect(menu.locator("a svg")).toHaveCount(1);
    const marker = current.locator("svg");
    await expect(marker).toBeVisible();
    await expect(marker).toHaveAttribute("aria-hidden", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });
}
