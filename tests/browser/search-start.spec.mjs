import { test, expect } from "@playwright/test";

const locales = [
  ["cs", 320, "Procházet podle kategorií", ["Kurzy", "Materiály", "Hry"]],
  ["en", 1280, "Browse by category", ["Courses", "Materials", "Games"]],
];

for (const [locale, width, heading, labels] of locales) {
  test(`unused site search offers localized shortcuts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}/hledat`);
    const main = page.locator("main");
    const browse = main.getByRole("navigation", { name: heading });
    const [courses, materials, games] = labels.map(name => browse.getByRole("link", { name, exact: true }));
    await expect(courses).toHaveAttribute("href", `/${locale}/kurzy`);
    await expect(materials).toHaveAttribute("href", `/${locale}/materialy`);
    await expect(games).toHaveAttribute("href", `/${locale}/stale-hry`);
    for (const link of [courses, materials, games]) {
      const rect = await link.boundingBox();
      expect(rect?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(rect.x + rect.width).toBeLessThanOrEqual(width);
    }
    await main.getByRole("button", { name: locale === "cs" ? "Hledat" : "Search", exact: true }).focus();
    await page.keyboard.press("Tab");
    await expect(courses).toBeFocused();
    await page.goto(`/${locale}/hledat?q=zzzsitematchnone92839`);
    await expect(browse).toHaveCount(0);
    const fallback = main.getByRole("link", { name: locale === "cs" ? "Prohlédnout kurzy" : "Browse courses", exact: true });
    const fallbackRect = await fallback.boundingBox();
    expect(fallbackRect?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
}
