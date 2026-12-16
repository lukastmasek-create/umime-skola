import { expect, test } from "@playwright/test";

const crew = { loggedIn: true, userId: "fixture-pupil", groups: [], duels: [] };
const league = {
  loggedIn: true, tier: 0, movement: 0, rank: 6, size: 30, promote: 5, demote: 5,
  endsAt: "2030-01-08T00:00:00Z",
  rows: Array.from({ length: 30 }, (_, i) => ({
    id: `fixture-${i}`, name: `Hráč ${i + 1}`, avatar: null, me: i === 5, xp: 100 - i,
  })),
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("crew shortcuts bypass the weekly league and reach the existing join form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/liga", (route) => route.fulfill({ json: league }));
  let joinPayload;
  await page.route("**/api/parta", (route) => {
    if (route.request().method() === "POST") joinPayload = route.request().postDataJSON();
    return route.fulfill({ json: crew });
  });
  await page.goto("/cs/parta");
  const nav = page.getByRole("navigation", { name: "Na této stránce" });
  await expect(nav.getByRole("link")).toHaveCount(3);
  const target = page.getByRole("heading", { name: "Moje party" });
  await nav.getByRole("link", { name: "Moje party" }).press("Enter");
  await expect(page).toHaveURL(/#moje-party$/);
  await expect(target).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: /Název party/ })).toBeFocused();
  const code = page.getByRole("textbox", { name: "Kód party" });
  await code.fill("ABCD");
  await page.getByRole("button", { name: "Připojit se" }).click();
  await expect.poll(() => joinPayload).toEqual({ action: "join", code: "ABCD" });
});

test("a direct fragment works if the section loads later, without a missing league link", async ({ page }) => {
  await page.route("**/api/parta", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({ json: crew });
  });
  await page.route("**/api/liga", (route) => route.fulfill({ json: { error: "fixture" } }));
  await page.goto("/en/parta#souboje");
  await expect(page.getByRole("heading", { name: "Duels", exact: true })).toBeFocused();
  const nav = page.getByRole("navigation", { name: "On this page" });
  await expect(nav.getByRole("link")).toHaveCount(2);
  await expect(nav.getByRole("link", { name: "Weekly league" })).toHaveCount(0);
});

test("signed-out crews do not display links to missing sections", async ({ page }) => {
  await page.route("**/api/{parta,liga}", (route) => route.fulfill({ json: { loggedIn: false } }));
  await page.goto("/cs/parta#souboje");
  await expect(page.locator(".parta-page").getByRole("link", { name: "Přihlásit se", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Na této stránce" })).toHaveCount(0);
});
