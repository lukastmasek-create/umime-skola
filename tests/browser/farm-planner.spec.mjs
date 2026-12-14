import { test, expect } from "@playwright/test";

const crops = ["cabbage", "watermelon", "cherry", "peach", "lavender", "rose"];

async function openFarm(page, { locale = "cs", rich = false, coins = rich ? 1000 : 60 } = {}) {
  const posts = [];
  const now = Date.now();
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/stale-hry/vyzvy*", (route) => route.fulfill({ json: { loggedIn: false } }));
  await page.route("**/api/profil?summary=1", (route) => route.fulfill({ json: { loggedIn: false } }));
  await page.route("**/api/stale-hry/farma", (route) => {
    if (route.request().method() === "POST") posts.push(route.request().postDataJSON());
    return route.fulfill({ json: {
      now, points: 0, learningBonus: rich ? 0.5 : 0,
      state: {
        v: 1, coins, xp: rich ? 15000 : 0, lastSeen: now, totalEarned: 0,
        stock: {}, siloUpgrades: 0, animals: {}, ordersDone: 0, orders: [],
        plots: rich ? crops.map((crop) => ({ crop, plantedAt: now - 86_400_000 })) : Array(6).fill(null),
      },
    } });
  });
  await page.goto(`/${locale}/stale-hry/farma`);
  await page.locator(".farm-plan summary").press("Enter");
  await expect(page.locator(".farm-plan-card")).toHaveCount(2);
  return posts;
}

test("Farma compares one harvest with equal time, then selects without spending", async ({ page }) => {
  const posts = await openFarm(page);
  const formula = page.locator(".farm-plan-numbers strong");
  await expect(formula).toHaveText(["10 − 5 = 5", "17 − 8 = 9"]);
  await page.getByRole("button", { name: /Stejný čas/ }).press("Space");
  await expect(formula).toHaveText(["20 − 10 = 10", "17 − 8 = 9"]);
  await page.getByRole("button", { name: /Vybrat semínko · Mrkev/ }).press("Enter");
  await expect(page.locator(".farm-plant")).toContainText("Mrkev");
  await expect(page.locator(".farm-wallet dd").first()).toHaveText("60");
  await expect(page.locator(".farm-plan select").first().locator("option")).toHaveCount(2);
  expect(posts).toEqual([]);
});

test("Farma has all six new plot models and three visible stages per preview", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const posts = await openFarm(page, { rich: true, locale: "fr" });
  await expect(page.locator(".farm-plot-bed svg")).toHaveCount(6);
  for (const crop of crops) {
    await page.locator(".farm-plan select").first().selectOption(crop);
    await expect(page.locator(".farm-plan-stages").first().locator("svg")).toHaveCount(3);
  }
  await expect(page.locator(".farm-plan-stages > span").first()).toHaveCSS("animation-name", "none");
  expect(await page.locator(".farm-plan").evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  expect(posts).toEqual([]);
});

test("Farma prices only the first rescue seed at zero and flags a missing budget", async ({ page }) => {
  const posts = await openFarm(page, { coins: 0 });
  await page.getByRole("button", { name: /Stejný čas/ }).click();
  await expect(page.locator(".farm-plan-numbers strong").first()).toHaveText("20 − 5 = 15");
  await expect(page.locator(".farm-plan-shortfall")).toContainText("8");
  await expect(page.getByRole("button", { name: /Vybrat semínko · Mrkev/ })).toBeDisabled();
  expect(posts).toEqual([]);
});
