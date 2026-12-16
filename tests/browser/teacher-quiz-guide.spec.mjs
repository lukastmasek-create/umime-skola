import { test, expect } from "@playwright/test";

test("teacher can reach the live-quiz guide, then the pupil code field", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/ucitele");

  const jump = page.getByRole("link", { name: "Jak spustit kvíz ve třídě", exact: true });
  const guide = page.getByRole("region", { name: "Jak spustit kvíz ve třídě" });
  await expect(page.getByRole("link", { name: "Založit živý kvíz", exact: true })).toHaveAttribute("href", "/cs/hrat-spolecne/nova");
  await expect(page.getByRole("main").locator("a[href='#ceny']")).toBeVisible();
  await expect(page.getByRole("main").locator("a[href='#faq']")).toBeVisible();
  await jump.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/ucitele#jak-spustit-kviz$/);
  await expect(guide.getByRole("heading", { level: 2 })).toBeFocused();
  await expect(guide.getByRole("heading", { level: 3 })).toHaveText([
    "Založ kvíz", "Pozvi žáky", "Spusť hru, až jsou všichni připravení",
  ]);
  const pupil = guide.getByRole("link", { name: "Otevřít stránku pro zadání kódu" });
  await pupil.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/hrat-spolecne#live-pin$/);
  await expect(page.locator("#live-pin")).toBeVisible();
});
