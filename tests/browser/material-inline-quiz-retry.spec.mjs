import { expect, test } from "@playwright/test";

const lesson = "/cs/materialy/hudebka/cesti-skladatele";

test("retrying one inline lesson quiz reopens it without clearing another", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(lesson);

  const first = page.locator(".study-quiz").filter({ hasText: "Kdo složil symfonickou báseň Vltava?" });
  const second = page.locator(".study-quiz").filter({ hasText: "Který skladatel napsal operu Rusalka?" });
  const retry = first.getByRole("button", { name: "Znovu" });
  await expect(retry).toHaveCount(0);

  await second.getByRole("button", { name: "Antonín Dvořák" }).click();
  await expect(second.getByRole("status")).toHaveText("Správně!");
  const wrong = first.getByRole("button", { name: "Leoš Janáček" });
  await wrong.focus();
  await page.keyboard.press("Enter");
  await expect(first.getByRole("status")).toContainText("Bedřich Smetana");

  await page.keyboard.press("Tab");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(first.getByText("Kdo složil symfonickou báseň Vltava?", { exact: true })).toBeFocused();
  await expect(first.getByRole("status")).toBeEmpty();
  await expect(retry).toHaveCount(0);
  await expect(second.getByRole("status")).toHaveText("Správně!");

  await first.getByRole("button", { name: "Bedřich Smetana" }).click();
  await expect(first.getByRole("status")).toHaveText("Správně!");
  await expect(retry).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${lesson}$`));
});
