import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("motion", "off");
  });
});

test("school-only escape ranking has two clear routes for a signed-out pupil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const path = "/cs/zebricky?tab=unikovky&room=pirate&rozsah=skola";
  await page.goto(path);
  const panel = page.getByRole("region", { name: "Moje škola", exact: true });
  const login = panel.getByRole("link", { name: "Přihlásit se", exact: true });
  const others = panel.getByRole("link", { name: "Zobrazit všechny hráče" });
  await expect(login).toHaveAttribute("href", "/cs/prihlaseni?" + new URLSearchParams({ next: path }));
  const box = await login.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  await others.press("Enter");
  await expect(page).toHaveURL(/\/cs\/zebricky\?tab=unikovky&room=pirate$/);
  await expect(panel).toHaveCount(0);
});

test("school settings starts in School and links back to a known localized ranking", async ({ page }) => {
  await page.route("**/api/skola", route => route.fulfill({ json: { loggedIn: true, school: null } }));
  await page.goto("/en/nastaveni?sekce=skola&tab=unikovky&room=pirate");
  await expect(page.getByRole("heading", { name: "My school", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to rankings" })).toHaveAttribute("href",
    "/en/zebricky?tab=unikovky&room=pirate&rozsah=skola");
  await page.goto("/en/nastaveni?sekce=skola&tab=unikovky&room=pirate&room=lab");
  await expect(page.getByRole("link", { name: "Back to rankings" })).toHaveCount(0);
  await page.goto("/en/nastaveni");
  await expect(page.getByRole("heading", { name: "My school", exact: true })).toHaveCount(0);
});
