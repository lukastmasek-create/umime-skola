import { expect, test } from "@playwright/test";

const variants = [
  ["cs/o-nas", ".home-faq-item", ".home-faq-mark"],
  ["en/ucitele", ".faq-item", ".faq-chev"],
];

for (const [path, selector, indicator] of variants) {
  for (const mode of ["system", "site"]) {
    test(`${path} disclosure stays still and keyboard operable with ${mode} reduced motion`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.emulateMedia({ reducedMotion: mode === "system" ? "reduce" : "no-preference" });
      await page.addInitScript((mode) => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
        if (mode === "site") localStorage.setItem("motion", "off");
      }, mode);
      await page.goto("/" + path);
      if (mode === "site") await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      const item = page.locator(selector).first();
      const summary = item.locator("summary");
      const answer = item.locator("p");
      const mark = item.locator(indicator);
      await summary.focus();
      await expect(summary).toBeFocused();
      await expect(answer).toBeHidden();
      await page.keyboard.press("Enter");
      await expect(item).toHaveAttribute("open", "");
      await expect(answer).toBeVisible();
      await summary.hover();
      await expect(item).toHaveCSS("transition-property", "none");
      await expect(item).toHaveCSS("translate", "none");
      await expect(item).toHaveCSS("rotate", "none");
      await expect(item).toHaveCSS("scale", "none");
      await expect(mark).toHaveCSS("transition-property", "none");
      await expect(mark).toHaveCSS("translate", "none");
      await expect(mark).toHaveCSS("scale", "none");
      if (path.endsWith("o-nas")) {
        expect(await mark.evaluate((node) => getComputedStyle(node, "::after").transitionProperty)).toBe("none");
      }
      await page.keyboard.press("Space");
      await expect(item).not.toHaveAttribute("open", "");
      await expect(answer).toBeHidden();
      await expect(summary).toBeFocused();
    });
  }
}

test("normal motion retains transitions in the Teacher disclosure", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/en/ucitele");
  const item = page.locator(".faq-item").first();
  const summary = item.locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(item).toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await expect(item).not.toHaveCSS("transition-property", "none");
  await expect(item.locator("p")).toBeVisible();
  await expect(item).not.toHaveAttribute("style", /height:/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });
  test("the About disclosure still opens and closes natively", async ({ page }) => {
    await page.goto("/cs/o-nas");
    const item = page.locator(".home-faq-item").first();
    const answer = item.locator("p");
    const summary = item.locator("summary");
    await expect(answer).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();
    await page.keyboard.press("Space");
    await expect(answer).toBeHidden();
    await expect(summary).toBeFocused();
  });
});

test.describe("touch", () => {
  test.use({ viewport: { width: 320, height: 750 }, hasTouch: true, isMobile: true });
  test("the Teacher card opens when its padding is tapped", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto("/en/ucitele");
    const item = page.locator(".faq-item").first();
    const summary = item.locator("summary");
    await expect(item.locator("p")).toBeHidden();
    await item.tap({ position: { x: 14, y: 12 } });
    await expect(item).toHaveAttribute("open", "");
    await expect(item.locator("p")).toBeVisible();
    const rect = await summary.boundingBox();
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.x + rect.width).toBeLessThanOrEqual(320);
    await item.tap({ position: { x: 14, y: 12 } });
    await expect(item).not.toHaveAttribute("open", "");
  });
});
