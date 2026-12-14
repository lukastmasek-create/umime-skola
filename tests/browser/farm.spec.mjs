import { test, expect } from "@playwright/test";

const farm = "/cs/stale-hry/farma";
const api = "**/api/stale-hry/farma";

function snapshot({ now = Date.now(), coins = 60, xp = 0, plot = null, stock = {} } = {}) {
  return {
    now, points: 0, learningBonus: 0,
    level: { level: 1, percent: Math.floor(xp * 100 / 30), intoLevel: xp, needed: 30, maxed: false },
    state: {
      v: 1, coins, xp, lastSeen: now, totalEarned: 0, stock, siloUpgrades: 0,
      plots: [plot, null, null, null, null, null], animals: {}, ordersDone: 0,
      orders: [{ id: "a", items: [{ item: "carrot", qty: 2 }], coins: 50, xp: 7 }],
    },
  };
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  for (const url of ["**/api/profil?summary=1", "**/api/stale-hry/vyzvy*"]) {
    await page.route(url, route => route.fulfill({ json: { loggedIn: false } }));
  }
});

test("Farma sends guests back to their farm after sign-in", async ({ page }) => {
  await page.route(api, route => route.fulfill({ status: 401, json: { error: "login-required" } }));
  await page.goto(farm);
  const login = page.locator(".farm-page").getByRole("link", { name: /Přihlásit se/ });
  await expect(login).toBeVisible();
  await expect(login).toHaveAttribute("href", "/cs/prihlaseni?next=" + encodeURIComponent(farm));
  await expect(page.locator(".farm-plot")).toHaveCount(0);
});

test("Farma plants, grows across a reload, harvests and sells from the silo", async ({ page }) => {
  const plantedAt = Date.now();
  let now = plantedAt;
  const actions = [];
  const saves = [
    {},
    { coins: 52, plot: { crop: "carrot", plantedAt } },
    { coins: 52, xp: 2, stock: { carrot: 1 } },
    { coins: 69, xp: 3 },
  ];
  await page.route(api, route => {
    const req = route.request();
    if (req.method() === "POST") actions.push(req.postDataJSON());
    return route.fulfill({ json: snapshot({ ...saves[actions.length], now }) });
  });
  await page.goto(farm);
  const plot = page.locator(".farm-plot").first();
  const coins = page.locator(".farm-wallet dd").first();
  const carrot = page.locator(".farm-seed").filter({ hasText: "Mrkev" });
  await carrot.click();
  await expect(carrot).toHaveAttribute("aria-pressed", "true");
  await plot.click();
  await expect.poll(() => actions).toEqual([{ action: "plant", crop: "carrot", plot: 0 }]);
  await expect(coins).toHaveText("52");
  await expect(plot).toBeDisabled();

  // Advance the server clock, not the browser timer.
  now += 6 * 60_000;
  await page.reload();
  await expect(plot).toHaveAttribute("data-ripe", "true");
  await plot.click();
  await expect.poll(() => actions[1]).toEqual({ action: "harvest", plot: 0 });
  await page.getByRole("tab", { name: "Sýpka" }).click();
  const sell = page.getByRole("button", { name: /Prodat vše/ });
  await sell.click();
  await expect.poll(() => actions[2]).toEqual({ action: "sell", item: "all" });
  await expect(coins).toHaveText("69");
  await expect(sell).toBeDisabled();
});

test("Farma retries an outage and rolls back a rejected plant even if resync fails", async ({ page }) => {
  let reads = 0;
  let rejectPlant;
  const pending = new Promise(resolve => { rejectPlant = resolve; });
  await page.route(api, async route => {
    if (route.request().method() === "POST") {
      await pending;
      return route.fulfill({ status: 409, json: { error: "conflict" } });
    }
    if (++reads === 2) return route.fulfill({ json: snapshot() });
    return route.fulfill({ status: 503, json: { error: "unavailable" } });
  });
  await page.goto(farm);
  await page.getByRole("button", { name: "Zkusit znovu" }).click();
  const coins = page.locator(".farm-wallet dd").first();
  const plot = page.locator(".farm-plot").first();
  await expect(coins).toHaveText("60");
  await plot.click();
  try {
    await expect(coins).toHaveText("55");
  } finally {
    rejectPlant();
  }
  await expect.poll(() => reads).toBe(3);
  await expect(coins).toHaveText("60");
  await expect(plot).toBeEnabled();
});

test.describe("Farma on touch screens", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });

  test("harvest takes priority, then planting and a shortcut to the silo", async ({ page }) => {
    const posts = [];
    await page.route(api, route => {
      if (route.request().method() === "POST") posts.push(route.request().postDataJSON());
      const json = posts.length
        ? snapshot({ stock: { wheat: 1 }, xp: 1 })
        : snapshot({ plot: { crop: "wheat", plantedAt: Date.now() - 3 * 60_000 } });
      return route.fulfill({ json });
    });
    await page.goto(farm);
    const actions = page.locator(".farm-actions");
    // A repeat tap on Harvest must not plant seeds in the newly emptied field.
    const plant = actions.getByRole("button").nth(0);
    const harvest = actions.getByRole("button").nth(1);
    await expect(plant).toHaveAccessibleName(/^Zasadit/);
    await expect(plant).toBeEnabled();
    await expect(harvest).toHaveAccessibleName(/^Sklidit/);
    await expect(harvest).toHaveClass(/\bfarm-primary\b/);
    await page.evaluate(() => document.fonts.ready);
    await expect(harvest).toBeInViewport({ ratio: 0.95 });
    const finish = button => button.evaluate(el => [null, "::before", "::after"].map(layer => {
      const style = getComputedStyle(el, layer);
      return [style.backgroundColor, style.backgroundImage, style.boxShadow];
    }));
    expect(await finish(harvest)).not.toEqual(await finish(plant));

    await harvest.tap();
    await expect.poll(() => posts).toEqual([{ action: "harvestAll" }]);
    await expect(harvest).toHaveAccessibleName(/^Sklidit/);
    await expect(harvest).toBeDisabled();
    await expect(plant).toHaveClass(/\bfarm-primary\b/);
    await expect(plant).toBeEnabled();
    await actions.locator(".farm-jump").tap();
    const silo = page.getByRole("tab", { name: /^Sýpka/ });
    await expect(silo).toBeFocused();
    await expect(silo).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("button", { name: /Prodat vše/ })).toBeEnabled();
  });
});

test("Farma tabs support the keyboard and light theme controls fit narrow and wide layouts", async ({ page }) => {
  await page.route(api, route => route.fulfill({ json: snapshot() }));
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/fr/stale-hry/farma");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const tabs = page.locator(".farm-tabs").getByRole("tab");
  await expect(tabs).toHaveCount(4);
  await tabs.first().press("End");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.first()).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.last()).toBeFocused();
  await tabs.last().press("Home");
  await expect(tabs.first()).toBeFocused();
  await page.locator(".farm-locked summary").click();
  await expect(page.locator(".farm-locked .farm-seed").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const controls = page.locator(".farm-tabs button, .farm-seed, .farm-actions button, .farm-plot");
    const clipped = await controls.evaluateAll(nodes => nodes.filter(el => {
      const box = el.getBoundingClientRect();
      return box.left < -0.5 || box.right > innerWidth + 0.5 || box.width < 44 || box.height < 44
        || el.scrollWidth > el.clientWidth + 1;
    }).map(el => el.textContent));
    expect(clipped, "Controls at " + width + "px").toEqual([]);
    const actions = await page.locator(".farm-actions").boundingBox();
    const seeds = await page.locator(".farm-seed-panel").boundingBox();
    const plots = await page.locator(".farm-plot-panel").boundingBox();
    expect(actions.y + actions.height).toBeLessThanOrEqual(Math.min(seeds.y, plots.y) + 1);
    if (width < 400) expect(seeds.y + seeds.height <= plots.y || plots.y + plots.height <= seeds.y).toBe(true);
    else expect(seeds.x + seeds.width <= plots.x || plots.x + plots.width <= seeds.x).toBe(true);
  }
});
