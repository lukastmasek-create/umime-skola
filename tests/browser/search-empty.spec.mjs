import { test, expect } from "@playwright/test";

for (const [locale, label, width] of [["cs", "Prohlédnout kurzy", 390], ["en", "Browse courses", 1280]]) {
  test(`an empty ${locale} search links to the localized course catalogue`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    const search = `/${locale}/hledat`;
    const browse = page.locator("main").getByRole("link", { name: label, exact: true });

    await page.goto(search);
    await expect(browse).toHaveCount(0);
    const field = page.getByRole("searchbox");
    await field.fill("zzqxxvnoresultszzqxxv");
    await field.press("Enter");
    await expect(page).toHaveURL(url => url.searchParams.has("q"));
    await expect(browse).toHaveAttribute("href", `/${locale}/kurzy`);

    if (width < 640) await browse.click();
    else {
      await browse.focus();
      await expect(browse).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(page).toHaveURL(url => url.pathname === `/${locale}/kurzy`);
  });
}
