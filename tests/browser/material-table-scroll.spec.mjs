import { expect, test } from "@playwright/test";

const shapes = "/cs/materialy/matematika/geometricke-tvary#sekce-1";
const multiply = "/cs/materialy/matematika/nasobeni-deleni";

test.use({ javaScriptEnabled: false });

test("a wide lesson table explains and supports native scrolling even before hydration", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(shapes);
  const section = page.locator(".materials-reading-section").first();
  const group = section.getByRole("group", { name: "Rovinné útvary" });
  await expect(section.getByText("Posuň tabulku do strany a uvidíš další sloupce.")).toBeVisible();
  expect(await group.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(group.getByRole("columnheader")).toHaveCount(4);
  await expect(group.getByRole("columnheader", { name: "Zvláštnost" })).toHaveAttribute("scope", "col");

  await section.getByRole("heading").focus();
  await page.keyboard.press("Tab");
  await expect(group).toBeFocused();
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowRight");
  await expect.poll(() => group.evaluate((node) => node.scrollWidth - node.clientWidth - node.scrollLeft)).toBeLessThan(2);
  await expect(group).toBeFocused();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(section.getByText("Posuň tabulku do strany a uvidíš další sloupce.")).toBeHidden();
  expect(await group.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
});

test("a two-column lesson table fits without an unnecessary swipe cue", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(multiply);
  const table = page.getByRole("table").first();
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  await expect(page.locator(".materials-table-hint")).toHaveCount(0);
  expect(await table.evaluate((node) => node.parentElement.scrollWidth - node.parentElement.clientWidth)).toBe(0);
});
