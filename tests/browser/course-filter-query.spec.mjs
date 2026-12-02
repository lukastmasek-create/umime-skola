import { test, expect } from "@playwright/test";

for (const [locale, width] of [["cs", 390], ["en", 1280]]) {
  test(`course grade links retain the applied query in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    const query = "sčítání & dělení";
    await page.goto(`/${locale}/kurzy/zakladni?q=${encodeURIComponent(query)}`);
    const grades = page.locator(".catalog-grade-list");
    const grade = grades.locator('a[href*="trida=3"]');
    const allGrades = grades.getByRole("link").first();
    const href = await grade.getAttribute("href");
    expect(new URL(href, page.url()).searchParams.get("q")).toBe(query);
    await grade.focus();
    await page.keyboard.press("Enter");
    await expect(grade).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);

    await allGrades.click();
    await expect(allGrades).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);
    expect(new URL(page.url()).searchParams.has("trida")).toBe(false);

    await page.goBack();
    await expect(grade).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);
  });
}
