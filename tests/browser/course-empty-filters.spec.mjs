import { expect, test } from "@playwright/test";

// Run with NODE_OPTIONS="--require=${PWD}/tests/browser/fixtures/empty-course-filters.cjs".
const enabled = process.env.NODE_OPTIONS?.includes("empty-course-filters.cjs");
const narrow = "?predmet=matematika&trida=3&q=zlomky#vyber-kurzu";
const results = "#vyber-kurzu";

for (const [locale, label, clearSearch, javaScriptEnabled] of [
  ["cs", "Zrušit filtry", "Vymazat hledání", true],
  ["en", "Clear filters", "Clear search", false],
]) {
  test.describe(locale, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
    test("clears subject and grade while preserving the query", async ({ page }) => {
      test.skip(!enabled, "Requires the synthetic catalogue fixture.");
      await page.addInitScript(() => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
      });
      const base = `/${locale}/kurzy/zakladni`;
      await page.goto(base + narrow);
      const reset = page.getByRole("link", { name: label, exact: true });
      const termOnly = `${base}?q=zlomky${results}`;
      const q = page.getByRole("searchbox");
      await expect(q).toHaveValue("zlomky");
      await expect(reset).toHaveAttribute("href", termOnly);
      const box = await reset.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      await expect(page.getByRole("link", { name: clearSearch, exact: true })).toHaveAttribute("href", `${base}?predmet=matematika&trida=3${results}`);
      await reset.press("Enter");
      await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === termOnly);
      await expect(q).toHaveValue("zlomky");
      await expect(page.locator(`${results} .course-paper`).filter({ hasText: "Zlomky" })).toBeVisible();
      await expect(reset).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === base + narrow);
      await expect(reset).toBeVisible();
    });
  });
}

test("unfiltered and failed searches do not suggest clearing filters", async ({ page }) => {
  test.skip(!enabled, "Requires the synthetic catalogue fixture.");
  const reset = page.getByRole("link", { name: "Clear filters", exact: true });
  await page.goto("/en/kurzy/zakladni?q=zz-no-match");
  await expect(page.getByRole("link", { name: "Clear search", exact: true })).toBeVisible();
  await expect(reset).toHaveCount(0);
  await page.goto("/en/kurzy/stredni?predmet=matematika");
  await expect(page.locator("#vyber-kurzu [role=alert]")).toBeVisible();
  await expect(reset).toHaveCount(0);
});
