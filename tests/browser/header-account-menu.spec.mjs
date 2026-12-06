import { test, expect } from "@playwright/test";

test("the header profile dropdown keeps the main account shortcuts and restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", (route) => route.fulfill({
    json: {
      loggedIn: true, name: "Test Student", avatar: "robot", title: "rookie",
      points: 200, school: null, unlocks: ["title:scholar"], level: 12, xp: 500,
      percent: 30, neededForNext: 70, intoLevel: 30,
    },
  }));

  await page.goto("/cs/kurzy");
  const trigger = page.getByRole("button", { name: "Profil, Úroveň 12", exact: true });
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Profil", exact: true });
  await expect(dialog).toBeFocused();
  await expect(dialog.getByText("Test Student", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Úroveň 12", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveCount(3);
  await expect(dialog.locator('a[href="/cs/profil"]')).toBeVisible();
  await expect(dialog.locator('a[href="/cs/prehled"]')).toBeVisible();
  await expect(dialog.locator('a[href="/cs/nastaveni"]')).toBeVisible();
  await expect(dialog.getByRole("button")).toHaveCount(2);
  await expect(dialog.getByRole("button", { name: "Odhlásit se", exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
