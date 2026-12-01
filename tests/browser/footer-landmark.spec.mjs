import { test, expect } from "@playwright/test";

for (const [locale, width, landmark, about] of [
  ["cs", 390, "Informace o webu", "O nás"],
  ["en", 1280, "Site information", "About us"],
]) {
  test(`the ${locale} footer has a distinguishable navigation landmark`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}`);
    const navigation = page.getByRole("navigation", { name: landmark, exact: true });
    await expect(navigation).toHaveCount(1);
    const link = navigation.getByRole("link", { name: about, exact: true });
    await expect(link).toHaveAttribute("href", `/${locale}/o-nas`);
    await link.focus();
    await expect(link).toBeFocused();
    if (width > 1000) await expect(page.getByRole("navigation", { name: "Main navigation", exact: true })).toBeVisible();
  });
}
