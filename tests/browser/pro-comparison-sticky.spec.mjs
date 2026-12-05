import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("Czech mobile keeps the row label beside the last plan while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("fontSize", "large"));
  await page.goto("/cs/pro");
  const comparison = page.locator("details.ps-comparison");
  await comparison.locator("summary").press("Enter");
  const scroll = comparison.getByRole("region", { name: "Porovnání tarifů" });
  await page.keyboard.press("Tab");
  await expect(scroll).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => scroll.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);

  const price = comparison.getByRole("rowheader", { name: "Orientační cena" });
  await scroll.evaluate(el => { el.scrollLeft = el.scrollWidth; });
  const result = await price.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const scroller = el.closest(".ps-comparison-scroll");
    const viewport = scroller.getBoundingClientRect();
    const school = el.closest("tr").lastElementChild;
    const value = document.createRange();
    value.selectNodeContents(school);
    const text = value.getBoundingClientRect();
    return { left: rect.left, right: rect.right, viewportLeft: viewport.left, viewportRight: viewport.right, textLeft: text.left, textRight: text.right, pos: scroller.scrollLeft, max: scroller.scrollWidth - scroller.clientWidth };
  });
  expect(result.max).toBeGreaterThan(0);
  expect(result.pos).toBeCloseTo(result.max, 0);
  expect(result.left).toBeGreaterThanOrEqual(result.viewportLeft - 1);
  expect(result.right).toBeLessThan(result.viewportRight);
  expect(result.textLeft).toBeGreaterThanOrEqual(result.right - 1);
  expect(result.textRight).toBeLessThanOrEqual(result.viewportRight);
});

test("English desktop comparison keeps all plans visible and the chosen plan marked", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/pro");
  const comparison = page.locator("details.ps-comparison");
  await comparison.locator("summary").press("Enter");
  const scroll = comparison.getByRole("region", { name: "Plan comparison" });
  await expect(comparison.getByRole("columnheader", { name: "Family Selected" })).toBeVisible();
  await expect(comparison.getByRole("columnheader", { name: "School" })).toBeVisible();
  expect(await scroll.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await expect(comparison.getByRole("rowheader", { name: "Indicative price" })).toHaveCSS("position", "static");
});
