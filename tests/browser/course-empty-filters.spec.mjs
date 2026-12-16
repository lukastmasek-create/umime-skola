import { expect, test } from "@playwright/test";

// Run with NODE_OPTIONS="--require=${PWD}/tests/browser/fixtures/empty-course-filters.cjs".
const enabled = process.env.NODE_OPTIONS?.includes("empty-course-filters.cjs");
const narrow = "?predmet=matematika&trida=3&q=zlomky#vyber-kurzu";
const results = "#vyber-kurzu";

for (const [locale, text, javaScriptEnabled] of [
  ["cs", {
    grade: "Všechny třídy", subject: "Všechny předměty", search: "Vymazat hledání",
    broaden: "Hledat ve všech kurzech", reset: "Zobrazit všechny kurzy bez filtrů",
  }, true],
  ["en", {
    grade: "All grades", subject: "All subjects", search: "Clear search",
    broaden: "Search all courses", reset: "Show all courses without filters",
  }, false],
]) {
  test.describe(locale, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
    test("widens exactly the selected part of a no-results filter", async ({ page }) => {
      test.skip(!enabled, "Requires the synthetic catalogue fixture.");
      await page.addInitScript(() => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
      });
      const base = `/${locale}/kurzy/zakladni`;
      await page.goto(base + narrow);
      const region = page.locator(".catalog-recovery");
      const action = (name) => region.getByRole("link", { name, exact: true });
      const gradeOnlyRemoved = `${base}?predmet=matematika&q=zlomky${results}`;
      const q = page.getByRole("searchbox");
      await expect(q).toHaveValue("zlomky");
      await expect(action(text.grade)).toHaveAttribute("href", gradeOnlyRemoved);
      await expect(action(text.subject)).toHaveAttribute("href", `${base}?trida=3&q=zlomky${results}`);
      await expect(action(text.search)).toHaveAttribute("href", `${base}?predmet=matematika&trida=3${results}`);
      await expect(action(text.broaden)).toHaveAttribute("href", `${base}?q=zlomky${results}`);
      await expect(action(text.reset)).toHaveAttribute("href", `${base}${results}`);
      for (const link of await region.getByRole("link").all()) {
        const box = await link.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width).toBeLessThanOrEqual(320);
      }
      await action(text.grade).press("Enter");
      await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === gradeOnlyRemoved);
      await expect(q).toHaveValue("zlomky");
      const card = page.locator(`${results} .course-paper`).filter({ hasText: "Zlomky" });
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute("href", `${base}/zlomky?predmet=matematika&q=zlomky`);
      await expect(region).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === base + narrow);
      await expect(action(text.grade)).toBeVisible();
    });
  });
}

test("unfiltered and failed searches do not offer irrelevant recovery actions", async ({ page }) => {
  test.skip(!enabled, "Requires the synthetic catalogue fixture.");
  const region = page.locator(".catalog-recovery");
  await page.goto("/en/kurzy/zakladni?q=zz-no-match");
  await expect(region.getByRole("link")).toHaveCount(1);
  await expect(region.getByRole("link", { name: "Clear search", exact: true })).toBeVisible();
  await page.goto("/en/kurzy/zakladni?predmet=matematika&trida=9&q=zz-no-match");
  await expect(region.getByRole("link", { name: "Clear search", exact: true })).toHaveCount(0);
  await expect(region.getByRole("link", { name: "All subjects", exact: true })).toHaveCount(0);
  await page.goto("/en/kurzy/maturita?predmet=matematika&q=zz-no-match");
  await expect(region).toHaveCount(0);
  await page.goto("/en/kurzy/stredni?predmet=matematika");
  await expect(page.locator("#vyber-kurzu [role=alert]")).toBeVisible();
  await expect(region).toHaveCount(0);
});
