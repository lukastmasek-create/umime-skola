import { test, expect } from "@playwright/test";

for (const [locale, label, width] of [["cs", "O nás", 390], ["en", "About us", 1280]]) {
  test(`the ${locale} footer opens its localized About page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);

    const about = page.locator("footer.site-footer").getByRole("link", { name: label, exact: true });
    const path = `/${locale}/o-nas`;
    await expect(about).toHaveAttribute("href", path);

    if (width < 640) await about.click();
    else {
      await about.focus();
      await expect(about).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(page).toHaveURL(url => url.pathname === path && !url.hash);
    await expect(page.locator("main").getByRole("heading", { name: label, level: 1, exact: true })).toBeVisible();
  });
}
