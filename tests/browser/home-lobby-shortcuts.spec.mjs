import { expect, test } from "@playwright/test";

for (const [locale, width, heading] of [["cs", 320, "Rychlé odkazy"], ["en", 1280, "Quick links"]]) {
  test(`lobby shortcuts stay separate from the selected tab in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    await page.goto(`/${locale}`);
    const lobby = page.locator(".home-games");
    const title = lobby.getByRole("heading", { name: heading, level: 3 });
    const quick = lobby.getByRole("list", { name: heading, exact: true });
    await expect(title).toBeVisible();
    await expect(quick.getByRole("link")).toHaveCount(4);
    expect(await quick.evaluate(el => el.closest('[role="tabpanel"]') === null)).toBe(true);
    const activeTab = lobby.getByRole("tab", { selected: true });
    await activeTab.focus();
    await page.keyboard.press("End");
    await expect(lobby.locator("#home-tab-together")).toHaveAttribute("aria-selected", "true");
    const first = quick.getByRole("link").first();
    await expect(first).toHaveAttribute("href", `/${locale}/denni-kviz`);
    await first.focus();
    await expect(first).toBeFocused();
    const box = await title.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}
