import { expect, test } from "@playwright/test";

test.skip(!process.env.TEST_DATABASE_URL, "Classic course game checks require a disposable course dataset.");

for (const options of [
  { width: 320, locale: "cs", game: "milionar", title: "Výstup na vrchol" },
  { width: 390, locale: "de", game: "milionar", title: "Gipfelsturm" },
  { width: 320, locale: "en", game: "blesk", title: "Lightning quiz" },
  { width: 1440, locale: "en", game: "milionar", title: "Summit Climb" },
]) {
  const { width, locale, game, title } = options;
  test(`${game} instructions fit with Large Text at ${width}px (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    const course = `/${locale}/kurzy/zakladni/zlomky`;
    await page.goto(`${course}/kurz/1/hra/${game}`);
    const start = page.locator(".fs-classic button.arena-btn.self-start");
    await start.press("Enter");
    const header = page.locator("header.game-instructions");
    await expect(header.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("font-size", "20px");
    const back = header.getByRole("link");
    await expect(back).toHaveAttribute("href", course);
    await back.focus();
    await expect(back).toBeFocused();
    const intro = header.locator("p");
    const sizes = await intro.evaluate((paragraph) => {
      const header = paragraph.parentElement;
      const style = getComputedStyle(header);
      const rect = header.getBoundingClientRect();
      const p = paragraph.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      return {
        paragraphWidth: p.width, headerWidth: rect.width,
        paragraphRight: p.right,
        contentRight: rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight),
        textRight: Math.max(...[...range.getClientRects()].map(r => r.right)),
        headingCenter: (header.querySelector("h1").getBoundingClientRect().top + header.querySelector("h1").getBoundingClientRect().bottom) / 2,
        paragraphCenter: (p.top + p.bottom) / 2,
      };
    });
    expect(sizes.paragraphRight, JSON.stringify(sizes)).toBeLessThanOrEqual(sizes.contentRight + 1);
    expect(sizes.textRight, JSON.stringify(sizes)).toBeLessThanOrEqual(sizes.contentRight + 1);
    expect(sizes.textRight, JSON.stringify(sizes)).toBeLessThanOrEqual(width + 1);
    if (width > 1000) expect(Math.abs(sizes.headingCenter - sizes.paragraphCenter)).toBeLessThan(2);

    if (game === "milionar") {
      const firstAnswer = page.getByRole("button", { name: /^A[.\s]/ }).first();
      await expect(firstAnswer).toBeVisible();
      await firstAnswer.focus();
      await expect(firstAnswer).toBeFocused();
      const fifty = page.getByRole("button", { name: "50:50" });
      await fifty.press("Enter");
      await expect(fifty).toBeDisabled();
    }
  });
}
