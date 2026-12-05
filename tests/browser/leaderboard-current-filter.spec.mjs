import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
});

async function current(nav, name, state) {
  const link = nav.getByRole("link", { name, exact: true });
  await expect(link).toHaveAttribute("aria-current", state);
  const mark = link.locator('span[aria-hidden="true"]');
  await expect(mark).toHaveText("✓");
  await expect(mark).toBeVisible();
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
  return link;
}

test("Czech mobile school rankings mark the selected board and scoring view", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cs/zebricky?tab=skoly");
  await current(page.getByRole("navigation", { name: "Žebříčky", exact: true }), "Škola vs škola", "page");
  const sort = page.getByRole("navigation", { name: "Řazení škol", exact: true });
  const total = await current(sort, "Celkem", "true");
  const box = await total.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await sort.getByRole("link", { name: "Průměr", exact: true }).press("Enter");
  await expect(page).toHaveURL(/tab=skoly&razeni=prumer$/);
  await current(sort, "Průměr", "true");
  await page.goBack();
  await current(sort, "Celkem", "true");
});

test("English room and audience filters mark independent URL-backed selections", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/zebricky?tab=unikovky&room=lab&rozsah=skola");
  const rooms = page.getByRole("navigation", { name: "Escape room", exact: true });
  const scope = page.getByRole("navigation", { name: "Ranking scope", exact: true });
  await expect(rooms.locator('a[aria-current="true"]')).toHaveAttribute("href", /room=lab&rozsah=skola$/);
  await current(scope, "My school", "true");
  await rooms.locator('a[href*="room=pirate"]').press("Enter");
  await expect(page).toHaveURL(/tab=unikovky&room=pirate&rozsah=skola$/);
  await expect(rooms.locator('a[aria-current="true"]')).toHaveAttribute("href", /room=pirate&rozsah=skola$/);
  await current(scope, "My school", "true");
  await scope.getByRole("link", { name: "Everyone", exact: true }).press("Enter");
  await expect(page).toHaveURL(/tab=unikovky&room=pirate$/);
  await expect(rooms.locator('a[aria-current="true"]')).toHaveAttribute("href", /room=pirate$/);
  await current(scope, "Everyone", "true");
});
