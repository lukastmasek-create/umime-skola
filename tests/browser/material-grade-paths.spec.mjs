import { test, expect } from "@playwright/test";

const index = "/cs/materialy";

test("the Materials grade chooser opens existing topic sections", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(index);

  const filters = page.getByRole("navigation", { name: "Vyber učivo podle třídy" });
  const scope = filters.getByRole("link", { name: "4.–6. třída", exact: true });
  const all = filters.getByRole("link", { name: "Všechny předměty", exact: true });
  const math = page.locator(".materials-index .px-card").filter({ hasText: "Matematika" });
  await expect(all).toHaveAttribute("aria-current", "page");
  await expect(math).toHaveAttribute("href", index + "/matematika");
  await scope.focus();
  await page.keyboard.press("Enter");
  await expect(scope).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/^Zobrazená témata: \d/)).toBeVisible();
  await expect(math).toHaveAttribute("href", index + "/matematika#uroven-2");
  await math.click();
  await expect(page).toHaveURL(/\/materialy\/matematika#uroven-2$/);
  await expect(page.locator("#uroven-2")).toBeVisible();
  await page.goBack();
  await expect(scope).toHaveAttribute("aria-current", "page");
  await all.click();
  await expect(math).toHaveAttribute("href", index + "/matematika");
  await page.goto(index + "?uroven=2&uroven=3");
  await expect(all).toHaveAttribute("aria-current", "page");
});
