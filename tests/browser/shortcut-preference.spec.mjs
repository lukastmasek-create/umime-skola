import { test, expect } from "@playwright/test";

test("the G shortcuts preference survives reload and can be re-enabled by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/en/nastaveni");

  const settings = page.locator("main");
  const section = settings.getByRole("button", { name: "Keyboard shortcuts", exact: true });
  const control = settings.getByRole("switch", { name: "Use G-key shortcuts" });
  const overlay = page.getByLabel("Shortcut reference", { exact: true });

  await section.click();
  await expect(control).toBeChecked();
  const row = await control.locator("..").boundingBox();
  expect(row?.height ?? 0).toBeGreaterThanOrEqual(44);
  await control.press("Space");
  await expect(control).not.toBeChecked();

  await page.reload();
  await section.click();
  await expect(control).not.toBeChecked();
  const search = page.locator("header a.site-search-link");
  await expect(search).toBeVisible();
  await search.focus();
  await search.press("g");
  await expect(overlay).toBeHidden();

  await control.press("Space");
  await expect(control).toBeChecked();
  await search.focus();
  await search.press("g");
  await expect(overlay).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(overlay).toBeHidden();
  await expect(search).toBeFocused();
});
