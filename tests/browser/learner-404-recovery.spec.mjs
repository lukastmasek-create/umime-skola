import { expect, test } from "@playwright/test";

const locales = ["cs", "en", "de", "ru", "uk", "ja", "es", "fr"];

test.use({ viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
}));

for (const locale of locales) {
  test(`a missing primary-school link offers the same locale's catalog first (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}/kurzy/zakladni/stara-lekce/neznamy/krok/navic`);
    const panel = page.locator(".missing-panel");
    const links = panel.getByRole("link");
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute("href", `/${locale}/kurzy/zakladni`);
    await expect(links.nth(1)).toHaveAttribute("href", `/${locale}`);
    await links.nth(0).focus();
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).toBeFocused();
    expect((await links.nth(0).boundingBox())?.height).toBeGreaterThanOrEqual(44);
  });
}

test("a missing material subject can return to the real lesson library", async ({ page }) => {
  await page.goto("/cs/materialy/neexistujici-predmet-pro-browser-test");
  const recover = page.locator(".missing-panel").getByRole("link", { name: "Výukové materiály" });
  await recover.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/materialy$/);
  await expect(page.locator(".materials-index").getByRole("heading", { level: 1 })).toBeVisible();
});

test("similar-looking paths keep generic links and work without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/cs/materialy-navic/neexistuje");
    const links = page.locator(".missing-panel").getByRole("link");
    await expect(links.nth(0)).toHaveAttribute("href", "/cs");
    await expect(links.nth(1)).toHaveAttribute("href", "/cs/kurzy");
    await page.goto("/cs/kurzy/zakladni/stara-lekce/neznamy/krok/navic");
    await expect(links.nth(0)).toHaveAttribute("href", "/cs/kurzy/zakladni");
  } finally {
    await page.close();
  }
});
