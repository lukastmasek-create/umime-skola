import { expect, test } from "@playwright/test";

test("the beginner route explains the actual modes before starting", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/unikovky");

  const intro = page.getByRole("region", { name: "Poprvé v únikovce?" });
  await expect(intro.getByText("Bez časového limitu", { exact: true })).toBeVisible();
  await expect(intro.getByText("S časomírou", { exact: true })).toBeVisible();
  await expect(intro).toContainText("Bez časového limitu.");
  await expect(page.locator(".game-library-room-meta").first()).toContainText("S časomírou:");

  await page.getByRole("button", { name: "Matematika", exact: true }).click();
  await expect(page.locator(".game-library-card")).toHaveCount(1);
  const starter = intro.getByRole("link", { name: "Hvězdárna" });
  await expect(starter).toHaveAttribute("href", "/cs/unikovky/observatory");
  await starter.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/unikovky\/observatory$/);
  await expect(page.getByRole("heading", { name: "Vyber režim" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Bez časového limitu/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^S časomírou/ })).toBeVisible();
});
