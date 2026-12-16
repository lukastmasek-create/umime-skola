import { expect, test } from "@playwright/test";

test("Scratch studio jumps and add feedback keep keyboard focus and the script", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cs/scratch");

  const nav = page.getByRole("navigation", { name: "Části studia" });
  const palette = page.locator("#scratch-blocks");
  const scripts = page.locator("#scratch-scripts");
  const stage = page.locator("#scratch-stage");

  await nav.getByRole("link", { name: "Bloky" }).press("Enter");
  await expect(palette).toBeFocused();
  const add = palette.getByRole("button", { name: "Po kliknutí na vlajku", exact: true });
  await add.press("Enter");
  await expect(palette.getByRole("status")).toHaveText("Bloků ve skriptu: 1");
  await expect(add).toBeFocused();

  await palette.getByRole("link", { name: "Tvoje skripty" }).first().press("Enter");
  await expect(scripts).toBeFocused();
  await expect(scripts.getByText("Po kliknutí na vlajku", { exact: true })).toBeVisible();
  await scripts.getByRole("link", { name: "Jeviště" }).press("Enter");
  await expect(stage).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(stage.getByRole("button", { name: "Spustit" })).toBeFocused();

  await page.getByRole("tab", { name: "Lekce" }).click();
  await expect(nav).toHaveCount(0);
  await page.getByRole("tab", { name: "Studio" }).click();
  await expect(scripts.getByText("Po kliknutí na vlajku", { exact: true })).toBeVisible();
});
