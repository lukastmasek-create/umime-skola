import { test, expect } from "@playwright/test";

for (const [locale, width, reducedMotion] of [["cs", 320, "no-preference"], ["de", 390, "reduce"], ["en", 1280, "no-preference"]]) {
  test(`skip link is visible on keyboard focus in ${locale} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);
    const skip = page.locator(".skip-link");
    await expect(skip).toHaveCSS("clip-path", "inset(50%)");
    await page.locator("html").evaluate(el => { el.style.fontSize = "200%"; });
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS("clip-path", "none");
    await expect(skip).toHaveCSS("transition-property", "none");
    const rect = await skip.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect.x).toBeGreaterThan(0);
    expect(rect.y).toBeGreaterThan(0);
    expect(rect.x + rect.width).toBeLessThan(width);
    expect(rect.height).toBeGreaterThanOrEqual(44);
    const unobscured = await skip.evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    expect(unobscured).toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.locator("main#obsah")).toBeFocused();
    await expect(skip).toHaveCSS("clip-path", "inset(50%)");
    await page.keyboard.press("Tab");
    await expect(page.locator("main#obsah :focus")).toHaveCount(1);
  });
}
