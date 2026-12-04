import { expect, test } from "@playwright/test";

test("the first-visit cookie notice opens at its heading on a short phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("fontSize", "large"));
  await page.goto("/cs");
  const dialog = page.getByRole("dialog", { name: /Malé cookies/ });
  const title = dialog.getByRole("heading", { name: /Malé cookies/ });
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect(title).toBeFocused();
  await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBe(0);
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: /Rozumím, jdeme hrát/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  const reopen = page.getByRole("button", { name: "Informace o cookies" });
  await reopen.focus();
  await page.keyboard.press("Enter");
  await expect(title).toBeFocused();
  await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(reopen).toBeFocused();
  await page.reload();
  await expect(dialog).toHaveCount(0);
});
