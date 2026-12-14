import { test, expect } from "@playwright/test";

test("Hvězdárna: deník si pamatuje jen nalezené stopy a respektuje zámky", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    let seed = 1129;
    Math.random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  });
  const posts = [];
  await page.route("**/api/unikovky", (route) => {
    posts.push(route.request().method());
    return route.fulfill({ status: 401, json: {} });
  });
  await page.goto("/cs/unikovky/observatory");
  await page.locator(".escape-voxel-mode").last().click();
  const game = page.locator(".escape-voxel-game");
  const journal = game.locator(".case-journal");
  const dialog = page.locator("dialog[open]");
  const cabinet = journal.locator(".case-places").getByRole("button", { name: /Skříňka s čočkami/ });
  const stars = journal.locator(".case-places").getByRole("button", { name: /Hvězdná mapa/ });
  await expect(journal.locator('[data-visit="fresh"]')).toHaveCount(7);
  await expect(game).not.toContainText("První číslice:");
  await expect(game).not.toContainText("Od Slunce: Merkur");
  await expect(game.locator(".case-pin, .case-notes")).toHaveCount(0);

  await cabinet.press("Enter");
  await expect(cabinet).toHaveAttribute("data-visit", "blocked");
  await expect(dialog).toHaveCount(0);
  await game.locator('.escape-voxel-hotspot[aria-label="Glóbus oblohy"]').press("Enter");
  await expect(journal).toContainText("Od Slunce: Merkur");
  await journal.locator(".case-pin").press("Enter");
  await stars.press("Enter");
  await expect(dialog.locator(".escape-trial-evidence")).toContainText("Od Slunce: Merkur");
  await page.keyboard.press("Escape");
  await expect(stars).toBeFocused();
  await expect(stars).toHaveAttribute("data-visit", "entered");
  await expect(game.locator(".case-notes")).toHaveCount(0);

  await stars.press("Enter");
  for (const index of [1, 2, 7, 12, 13, 14, 9, 14, 19, 24]) {
    await dialog.locator(".escape-mechanism-grid > *").nth(index).press("Enter");
  }
  await dialog.getByRole("button", { name: "Zkontrolovat", exact: true }).press("Enter");
  await expect(stars).toBeFocused();
  await expect(stars).toHaveAttribute("data-visit", "done");
  const note = game.locator(".case-notes");
  await expect(note.locator("li")).toHaveCount(1);
  await note.getByRole("textbox").fill("0");
  await note.locator(".case-pin").press("Enter");
  await cabinet.press("Enter");
  await expect(dialog).toHaveCount(0);
  await game.locator(".escape-voxel-inventory-item button").filter({ hasText: "Klíč od skříňky" }).press("Enter");
  await cabinet.press("Enter");
  await expect(dialog.locator(".escape-trial-evidence")).toContainText("První číslice:");
  await expect(game).not.toContainText("Druhá číslice:");
  await page.keyboard.press("Escape");
  await expect(cabinet).toBeFocused();
  await expect(note.getByRole("textbox")).toHaveValue("0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(posts).toEqual([]);
});
