import { expect, test } from "@playwright/test";

for (const [locale, width, bundles, searchName, clearName, noMatch] of [
  ["cs", 320, "Balíčky", "Hledat věc nebo prodejce", "Vymazat hledání", "Žádné balíčky neodpovídají hledání."],
  ["de", 1280, "Pakete", "Gegenstand oder Verkäufer suchen", "Suche leeren", "Keine Pakete passen zur Suche."],
]) {
  test.describe(locale, () => {
    test.use({ hasTouch: locale === "cs" });
    test(`clears an unmatched bundle query without leaving Bundles (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (locale === "cs") await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((lang) => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
        if (lang === "de") localStorage.setItem("motion", "off");
      }, locale);
      await page.route("**/api/trh", route => route.fulfill({ json: { offers: [] } }));
      await page.route("**/api/shop", route => route.fulfill({ json: { loggedIn: false } }));
      await page.route("**/api/shop?history=1", route => route.fulfill({ json: { history: [] } }));
      await page.goto(`/${locale}/trziste`);
      const bundleButton = page.getByRole("button", { name: bundles, exact: true });
      const search = page.getByRole("searchbox", { name: searchName, exact: true });
      const clear = page.getByRole("button", { name: clearName, exact: true });
      await bundleButton.click();
      const card = page.locator("main article").first();
      await expect(card).toBeVisible();
      const title = await card.locator("div > div").first().innerText();
      await search.fill(title);
      await expect(card).toBeVisible();
      await expect(clear).toHaveCount(0);

      await search.fill("zz-unknown-bundle-991");
      await expect(page.getByRole("status").filter({ hasText: noMatch })).toHaveText(noMatch);
      await expect(card).toHaveCount(0);
      const box = await clear.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (locale === "cs") await clear.tap();
      else await clear.press("Enter");
      await expect(search).toHaveValue("");
      await expect(search).toBeFocused();
      await expect(bundleButton).toHaveAttribute("aria-pressed", "true");
      await expect(card).toBeVisible();
      await expect(clear).toHaveCount(0);
    });
  });
}
