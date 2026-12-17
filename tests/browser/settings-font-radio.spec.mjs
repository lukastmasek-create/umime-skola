import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("homepage font style and site-wide size each support one keyboard stop and save independently", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/nastaveni");
  const classic = page.getByRole("radio", { name: "Classic", exact: true });
  const playful = page.getByRole("radio", { name: "Playful", exact: true });
  const medium = page.getByRole("radio", { name: "Medium", exact: true });
  const large = page.getByRole("radio", { name: "Large", exact: true });
  const html = page.locator("html");
  const heading = page.getByRole("heading", { name: "Homepage font style", exact: true });
  await expect(heading).toHaveCSS("font-family", /^["'_]*onest/i);
  await expect(playful).toBeChecked();
  await playful.focus();
  await page.keyboard.press("ArrowRight");
  await expect(classic).toBeFocused({ timeout: 3500 });
  await expect(classic).toBeChecked();
  await expect(classic.locator("..")).toHaveCSS("outline-style", "solid");
  await expect(heading).toHaveCSS("font-family", /^["'_]*onest/i);
  await expect(page.getByRole("radiogroup", { name: "Homepage font style", exact: true })).toHaveCount(1);
  await expect(page.getByRole("radiogroup", { name: "Font size" })).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(medium).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(large).toBeFocused();
  await expect(large).toBeChecked();
  await expect(classic).toBeChecked();
  await expect(html).toHaveAttribute("data-font", "classic");
  await expect(html).toHaveAttribute("data-font-size", "large");
  await page.reload();
  await expect(classic).toBeChecked();
  await expect(large).toBeChecked();
  await expect(heading).toHaveCSS("font-family", /^["'_]*onest/i);
  await large.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(medium).toBeChecked();
  await expect(html).not.toHaveAttribute("data-font-size");
  await expect(classic).toBeChecked();
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 900 } });

  test("Czech mobile font sizes remain tappable at the larger text size", async ({ page }) => {
    await page.goto("/cs/nastaveni");
    await expect(page.getByRole("radiogroup", { name: "Písmo na úvodní stránce", exact: true })).toBeVisible();
    const large = page.getByRole("radio", { name: "Velké", exact: true });
    const largePill = page.locator(".settings-choice").filter({ hasText: /^Velké$/ });
    await largePill.tap();
    await expect(large).toBeChecked();
    const box = await largePill.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await expect(page.locator("html")).toHaveAttribute("data-font-size", "large");
  });
});
