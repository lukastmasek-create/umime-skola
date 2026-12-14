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
    await expect(start).toBeVisible();
    await expect(page.locator(".glife .course-companion")).toHaveCount(0);
    await start.press("Enter");
    const header = page.locator("header.game-instructions");
    const heading = header.getByRole("heading", { name: title });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(page.locator(".glife .course-companion")).toHaveCount(0);
    await expect(page.locator("html")).toHaveCSS("font-size", "20px");
    const back = page.locator(".fs-inner > :is(.game-page-toolbar, .fs-bar) a");
    await expect(back).toHaveCount(1);
    await expect(back).toHaveAttribute("href", course);
    await expect(header.getByRole("link")).toHaveCount(0);

    const intro = header.locator(":scope > p").first();
    await expect(intro).toBeVisible();
    await expect(intro.locator("strong").first()).toBeVisible();
    const sizes = await intro.evaluate((paragraph) => {
      const header = paragraph.parentElement;
      const style = getComputedStyle(header);
      const rect = header.getBoundingClientRect();
      const p = paragraph.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      return {
        paragraphRight: p.right,
        contentRight: rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight),
        textRight: Math.max(...[...range.getClientRects()].map(r => r.right)),
      };
    });
    expect(sizes.paragraphRight, JSON.stringify(sizes)).toBeLessThanOrEqual(sizes.contentRight + 1);
    expect(sizes.textRight, JSON.stringify(sizes)).toBeLessThanOrEqual(sizes.contentRight + 1);
    expect(sizes.textRight, JSON.stringify(sizes)).toBeLessThanOrEqual(width + 1);

    const help = header.locator("button[aria-expanded]");
    await expect(help).toHaveAttribute("aria-expanded", "false");
    await expect(help).toBeVisible();
    const instructionsId = await help.getAttribute("aria-controls");
    const controls = header.locator(`[id="${instructionsId}"]`);
    await expect(controls).toBeHidden();
    await help.press("Enter");
    await expect(help).toHaveAttribute("aria-expanded", "true");
    await expect(controls).toBeVisible();
    await expect(help).toBeFocused();
    await expect(controls.locator(".classic-companion-motion")).toBeDisabled();
    await help.press("Enter");
    await expect(controls).toBeHidden();
    await back.focus();
    await expect(back).toBeFocused();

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

test("Word search keeps the companion animation preference without the idle card", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("motion", "on");
    localStorage.setItem("umime:companion-animation", "on");
  });
  await page.goto("/cs/kurzy/zakladni/zlomky/kurz/1/hra/osmismerka");
  const stage = page.locator(".glife");
  const controls = stage.locator(".classic-guide-toggle");
  await controls.press("Enter");
  const animations = stage.getByRole("button", { name: "Animace společníka" });
  await expect(animations).toHaveAttribute("aria-pressed", "true");
  await animations.press("Enter");
  await expect(animations).toBeFocused();
  await expect(animations).toHaveAttribute("aria-pressed", "false");
  await stage.locator(".classic-guide-start").press("Enter");
  await expect(stage.locator(".cw-search")).toBeVisible();
  await expect(stage.locator(".course-companion")).toHaveCount(0);
  await controls.press("Enter");
  await expect(animations).toHaveAttribute("aria-pressed", "false");
});
