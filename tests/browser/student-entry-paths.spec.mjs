import { expect, test } from "@playwright/test";

const locales = ["cs", "en", "de", "ru", "uk", "ja", "es", "fr"];

test.use({ viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
}));

for (const locale of locales) {
  test(`student entry paths are distinct and keyboard accessible (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}/zaci`);
    const starts = page.locator(".student-start-actions");
    const courses = starts.getByRole("link").nth(0);
    const join = starts.getByRole("link").nth(1);
    await expect(courses).toHaveAttribute("href", `/${locale}/kurzy/zakladni`);
    await expect(join).toHaveAttribute("href", `/${locale}/hrat-spolecne`);
    await expect(courses).toBeInViewport();
    await expect(join).toBeInViewport();
    await courses.focus();
    await page.keyboard.press("Tab");
    await expect(join).toBeFocused();
    expect((await join.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Enter");
    await expect(page.locator("#live-pin")).toBeVisible();
  });
}

test("both start links are available without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/cs/zaci");
    const starts = page.locator(".student-start-actions");
    await expect(starts.getByRole("link", { name: "Základní škola" })).toHaveAttribute("href", "/cs/kurzy/zakladni");
    await expect(starts.getByRole("link", { name: "Připojit se ke hře" })).toHaveAttribute("href", "/cs/hrat-spolecne");
  } finally {
    await page.close();
  }
});
