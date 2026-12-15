import { test, expect } from "@playwright/test";

const player = {
  loggedIn: true, userId: "player-a", name: "Vojta", avatar: "robot", frame: "gold", banner: "forest",
  level: 14, xp: 950, percent: 40, intoLevel: 40, neededForNext: 60, points: 123,
  title: null, school: null, unlocks: [],
};

test("the header profile shows the equipped look and loads the streak only on open", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 520 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let account = player;
  let requests = 0;
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: account }));
  await page.route("**/api/domov-prehled?streak=1", route => {
    requests++;
    return route.fulfill({ json: { loggedIn: true, userId: player.userId, streak: 7 } });
  });

  await page.goto("/cs/o-nas");
  const trigger = page.locator('button[aria-controls="header-account-panel"]');
  const panel = page.locator("#header-account-panel");
  await trigger.focus();
  expect(requests).toBe(0);
  await page.keyboard.press("Enter");
  await expect(panel).toBeFocused();
  await expect(panel.locator('[data-banner="forest"]')).toHaveCSS("background-image", /forest\.webp/);
  await expect(panel.locator('img[src*="robot-portret"]')).toBeVisible();
  await expect(panel.locator('[data-frame="gold"]').first()).toBeVisible();
  await expect(panel.locator("dl dd").first()).toHaveText("14");
  await expect(panel.getByRole("status")).toHaveText(/^7\s+dn/);
  expect(requests).toBe(1);
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  for (const route of ["profil", "prehled", "nastaveni"]) {
    await expect(panel.locator(`a[href="/cs/${route}"]`)).toBeVisible();
  }
  await expect(panel.locator(".acct-logout")).toBeVisible();

  // A stale response from the previous session must not become the next player's streak.
  account = { ...player, userId: "player-b", name: "Míša", banner: "candy", avatar: "cat" };
  await page.evaluate(() => window.dispatchEvent(new Event("umime:account-changed")));
  await expect(panel.locator('[data-banner="candy"]')).toBeVisible();
  await expect(panel.locator('img[src*="cat-portret"]')).toBeVisible();
  await expect(panel.getByRole("status")).toContainText("—");

  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("a failed streak read is not zero, and reopening can show a real zero", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { ...player, banner: null } }));
  let failed = true;
  await page.route("**/api/domov-prehled?streak=1", route => failed
    ? route.fulfill({ status: 503, json: { loggedIn: true, error: "unavailable" } })
    : route.fulfill({ json: { loggedIn: true, userId: player.userId, streak: 0 } }));

  await page.goto("/en/o-nas");
  const trigger = page.locator('button[aria-controls="header-account-panel"]');
  const panel = page.locator("#header-account-panel");
  await trigger.click();
  await expect(panel.getByRole("status")).toContainText("—");
  await expect(panel.locator("[data-banner]")).toHaveCount(0);
  await panel.locator(".acct-close").click();
  failed = false;
  await trigger.click();
  await expect(panel.getByRole("status")).toHaveText("0 days");
});
