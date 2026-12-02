import { test, expect } from "@playwright/test";

for (const [locale, width] of [["cs", 320], ["en", 1280]]) {
  test(`shared back link fits and is keyboard reachable in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}/hrat-spolecne/sady`);

    const main = page.locator("main");
    const back = main.locator("a.space-back-link");
    await expect(back).toHaveAttribute("href", `/${locale}/hrat-spolecne/nova`);
    await expect(back).toHaveAccessibleName(await back.locator("span").last().innerText());
    const rect = await back.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.width).toBeGreaterThanOrEqual(44);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(width);

    await main.focus();
    await page.keyboard.press("Tab");
    await expect(back).toBeFocused();
    await expect(back).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/hrat-spolecne/nova$`));
  });
}
