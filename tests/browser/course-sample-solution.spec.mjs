import { expect, test } from "@playwright/test";

// Run with NODE_OPTIONS="--require=${PWD}/tests/browser/fixtures/course-section-navigation.cjs".
const path = "/kurzy/zakladni/fixture-disclosure";

for (const [locale, width, sampleName, show, hide, touch] of [
  ["cs", 320, "Ukázková otázka", "Zobrazit řešení", "Skrýt řešení", true],
  ["fr", 390, "Question d’exemple", "Afficher la solution", "Masquer la solution", false],
]) {
  test.describe(locale, () => {
    test.use({ hasTouch: touch, javaScriptEnabled: touch, reducedMotion: "reduce" });

    test("the sample solution reveals and hides independently", async ({ page }) => {
      test.skip(!process.env.NODE_OPTIONS?.includes("course-section-navigation.cjs"), "Requires the synthetic course fixture.");
      await page.setViewportSize({ width, height: 900 });
      if (touch) await page.addInitScript(() => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
      });
      await page.goto(`/${locale}${path}`);
      const sample = page.locator("details.sw-sample");
      const sampleControl = sample.locator(":scope > summary");
      const answer = page.getByText("Fixture solution detail", { exact: false });
      await expect(sampleControl).toHaveText(sampleName);
      await expect(answer).toBeHidden();
      await sampleControl.press("Enter");
      const prompt = page.getByText("Fixture sample prompt");
      await expect(prompt).toBeVisible();
      const solution = sample.locator("details > summary").last();
      await expect(solution).toContainText(show, { useInnerText: true });
      const box = await solution.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (touch) {
        await solution.tap({ position: { x: box.width - 8, y: box.height / 2 } });
      } else {
        await page.keyboard.press("Tab");
        await expect(solution).toBeFocused();
        await expect(solution).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Space");
        await expect(solution).toBeFocused();
      }
      await expect(solution).toContainText(hide, { useInnerText: true });
      await expect(answer).toBeVisible();
      expect(await solution.evaluate((el) => getComputedStyle(el, "::after").rotate)).toBe("90deg");
      await solution.press("Enter");
      await expect(solution).toContainText(show, { useInnerText: true });
      await expect(answer).toBeHidden();
      await expect(prompt).toBeVisible();
    });
  });
}
