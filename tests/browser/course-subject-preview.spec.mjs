import { test, expect } from "@playwright/test";

test.skip(!process.env.TEST_DATABASE_URL, "Subject previews require a disposable browser-test database with primary-school math and physics.");

const path = "/cs/kurzy/zakladni";
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});
for (const direct of [true, false]) {
  test(`subject card previews after ${direct ? "direct load" : "changing filters"}`, async ({ page }) => {
    await page.goto(direct ? `${path}?predmet=matematika` : path);
    const math = page.locator('.sc-card[href*="predmet=matematika"]');
    const physics = page.locator('.sc-card[href*="predmet=fyzika"]');
    const preview = page.locator(".sb-bg .sb-preview[data-on]");
    if (!direct) {
      await physics.hover();
      await expect(page.locator(".sb-bg")).toHaveCount(0);
      await math.click();
    }
    await expect(math).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".sb-bg > img").first()).toHaveAttribute("src", /matematika-bg/);
    await physics.hover();
    await math.hover();
    await page.waitForTimeout(600);
    await expect(page.locator(".sb-bg .sb-preview")).toHaveCount(0);
    await physics.hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/, { timeout: 3500 });
    expect(new URL(page.url()).searchParams.get("predmet")).toBe("matematika");
    await page.mouse.move(5, 5);
    await expect(preview).toHaveCount(0);
    await math.focus();
    const subjectCards = page.locator(".sc-card");
    for (let remaining = await subjectCards.count(); remaining > 0; remaining--) {
      await page.keyboard.press("Tab");
      if (await physics.evaluate((link) => link === document.activeElement)) break;
    }
    await expect(physics).toBeFocused();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/);
    await page.keyboard.press("Enter");
    await expect(physics).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".sb-bg > img").first()).toHaveAttribute("src", /fyzika-bg/);
    await expect(page.locator(".sb-bg .sb-preview")).toHaveCount(0);
    await page.locator(".sc-all").click();
    await expect(page.locator(".sb-bg")).toHaveCount(0);
    await math.click();
    await expect(math).toHaveAttribute("aria-current", "page");
    await physics.hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/, { timeout: 3500 });
  });
}
