import { expect, test } from "@playwright/test";

test("the plan comparison reveals each plan without losing the row label", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
  });
  await page.goto("/cs/pro");
  const comparison = page.locator(".ps-comparison");
  const summary = comparison.locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  const scroller = comparison.getByRole("region", { name: "Porovnání tarifů" });
  const jumps = comparison.getByRole("group", { name: "Přejít na tarif" });
  const selected = scroller.locator("thead th[data-selected=true]");
  const originalPlan = await selected.textContent();

  for (const [plan, index] of [["Rodina", 2], ["Škola", 3], ["Jednotlivec", 1]]) {
    const jump = jumps.getByRole("button", { name: plan, exact: true });
    await jump.focus();
    await page.keyboard.press("Enter");
    await expect(jump).toBeFocused();
    expect((await jump.boundingBox()).height).toBeGreaterThanOrEqual(44);
    const rects = await scroller.evaluate((region, i) => {
      const area = region.getBoundingClientRect();
      const price = region.querySelector("tbody").rows[2];
      const label = price.cells[0].getBoundingClientRect();
      const cell = price.cells[i].getBoundingClientRect();
      return { areaLeft: area.left, areaRight: area.right, labelLeft: label.left, labelRight: label.right, cellLeft: cell.left, cellRight: cell.right };
    }, index);
    expect(rects.labelLeft).toBeGreaterThanOrEqual(rects.areaLeft - 1);
    expect(rects.cellLeft).toBeGreaterThanOrEqual(rects.labelRight - 1);
    expect(rects.cellRight).toBeLessThanOrEqual(rects.areaRight + 1);
    await expect(selected).toHaveText(originalPlan);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(jumps).toHaveCount(0);
  await expect(scroller).toBeVisible();
});
