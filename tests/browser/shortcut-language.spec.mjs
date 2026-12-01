import { test, expect } from "@playwright/test";

const locales = [
  ["en", 1280, "Shortcut reference", "Shortcuts", "Points and rewards shop", "Sections on this page"],
  ["cs", 390, "Přehled zkratek", "Zkratky", "Obchod s body a odměnami", "Sekce na této stránce"],
];

for (const [locale, width, reference, title, shop, sections] of locales) {
  test(`keyboard overlay uses ${locale} labels and returns focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}`);
    const search = page.locator("header a.site-search-link");
    await expect(search).toBeVisible();
    await search.focus();
    const card = page.getByLabel(reference, { exact: true });
    await expect(async () => {
      await page.keyboard.press("g");
      await expect(card).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 8_000 });
    await expect(card.getByText(title, { exact: true })).toBeVisible();
    await expect(card.getByText(shop, { exact: true })).toBeVisible();
    await page.keyboard.press("h");
    await expect(card.getByText(sections, { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card.getByText(sections, { exact: true })).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(card).toBeHidden();
    await expect(search).toBeFocused();
  });
}
