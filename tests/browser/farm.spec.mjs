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

async function expectControlsToFit(controls, width) {
  const clipped = await controls.evaluateAll(nodes => nodes.filter(el => {
    const box = el.getBoundingClientRect();
    return box.left < -0.5 || box.right > innerWidth + 0.5 || box.width < 44 || box.height < 44
      || el.scrollWidth > el.clientWidth + 1;
  }).map(el => el.textContent));
  expect(clipped, "Controls at " + width + "px").toEqual([]);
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
  const register = page.locator(".farm-page").getByRole("link", { name: "Vytvořit účet" });
  await expect(register).toHaveAttribute("href", "/cs/registrace?next=" + encodeURIComponent(farm));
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
  await expect(carrot.locator(".farm-price")).toHaveText("8 mincí");
  await carrot.click();
  await expect(page.locator(".farm-plant .farm-price")).toHaveText("48 mincí");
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
  await expect(sell).toContainText("17 mincí");
  await sell.click();
  await expect.poll(() => actions[2]).toEqual({ action: "sell", item: "all" });
  await expect(coins).toHaveText("69");
  await expect(sell).toBeDisabled();
});

test("Farma takes players from an empty silo back to the field", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.route(api, route => route.fulfill({ json: snapshot() }));
  await page.goto(farm);
  await page.getByRole("tab", { name: "Sýpka" }).click();
  await expect(page.getByRole("progressbar", { name: "Sýpka" })).toHaveAttribute("aria-valuenow", "0");
  await page.locator(".farm-stage-empty").getByRole("button", { name: "Pole" }).click();
  await expect(page.getByRole("tab", { name: "Pole" })).toBeFocused();
  await expect(page.locator(".farm-plant")).toBeEnabled();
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
    const ripe = { crop: "wheat", plantedAt: Date.now() - 3 * 60_000 };
    const field = snapshot({ plot: ripe });
    field.state.plots[1] = ripe;
    await page.route(api, route => {
      if (route.request().method() === "POST") posts.push(route.request().postDataJSON());
      return route.fulfill({ json: posts.length ? snapshot({ stock: { wheat: 2 }, xp: 2 }) : field });
    });
    await page.goto(farm);
    const pole = page.locator(".farm-tabs").getByRole("tab").first();
    await expect(pole).toHaveText("Pole");
    await expect(pole).toHaveAccessibleName(/Pole.*Sklidit: 2/);
    await expect(pole).toHaveAttribute("title", "Sklidit: 2");
    await expect(pole.locator(".farm-tab-ready")).toBeVisible();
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
    await expect(pole).toHaveAccessibleName("Pole");
    await expect(pole.locator(".farm-tab-ready")).toHaveCount(0);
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
  await expect(tabs).toHaveCount(5);
  await tabs.first().press("End");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.first()).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.last()).toBeFocused();
  await tabs.last().press("Home");
  await expect(tabs.first()).toBeFocused();
  const rim = button => button.evaluate(el => {
    const edge = getComputedStyle(el, "::before");
    return { color: getComputedStyle(el).getPropertyValue("--farm-rim").trim(), paint: edge.backgroundImage, cut: edge.clipPath };
  });
  for (const tab of [tabs.first(), tabs.nth(1)]) {
    const before = await rim(tab);
    expect(before.color).not.toBe("");
    expect(before.cut).not.toBe("none");
    await tab.hover();
    await expect(tab).toHaveCSS("text-decoration-line", "none");
    await expect(tab).toHaveCSS("filter", "none");
    expect(await rim(tab)).toEqual(before);
  }
  for (const control of [page.locator(".farm-plant"), page.locator(".farm-help summary"), page.locator(".farm-locked summary")]) {
    await control.hover();
    await expect(control).toHaveCSS("text-decoration-line", "none");
  }
  await page.locator(".farm-locked summary").click();
  await expect(page.locator(".farm-locked .farm-seed").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const controls = page.locator(".farm-tabs button, .farm-seed, .farm-actions button, .farm-plot");
    await expectControlsToFit(controls, width);
    const actions = await page.locator(".farm-actions").boundingBox();
    const seeds = await page.locator(".farm-seed-panel").boundingBox();
    const plots = await page.locator(".farm-plot-panel").boundingBox();
    expect(actions.y + actions.height).toBeLessThanOrEqual(Math.min(seeds.y, plots.y) + 1);
    if (width < 400) expect(seeds.y + seeds.height <= plots.y || plots.y + plots.height <= seeds.y).toBe(true);
    else expect(seeds.x + seeds.width <= plots.x || plots.x + plots.width <= seeds.x).toBe(true);
  }
});

test("Farma keeps a Výzvy question across tab changes and applies the reward", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const posts = [];
  const now = Date.now();
  const game = {
    started: true, progress: 1, nextChapter: 1, requirements: [1, 3, 5, 7, 9], boost: 0,
    meta: { streak: 1, best: 2, shield: 0, hints: 1, boostUntil: 0, chapter: 0 },
  };
  const pending = {
    game: "farm", kind: "quick", issuedAt: now, hidden: [], boss: null,
    q: { prompt: "Kolik je 6 + 2?", options: ["7", "8", "9", "10"], course: "Matematika", weak: false },
  };
  const result = {
    game: "farm", correct: true, correctIndex: 1, explanation: "6 + 2 = 8", boss: null,
    reward: { coins: 12, xp: 2, points: 1 }, gained: { shield: false, hint: false },
  };
  await page.route(api, route => route.fulfill({ json: snapshot({ coins: posts.length === 2 ? 72 : 60 }) }));
  let boardRequests = 0;
  await page.route("**/api/stale-hry/vyzvy*", route => {
    const req = route.request();
    if (req.url().endsWith("?board=farm")) {
      return ++boardRequests === 1 ? route.fulfill({ status: 503, json: {} }) : route.fulfill({ json: { rows: [] } });
    }
    if (req.method() === "POST") posts.push(req.postDataJSON());
    return route.fulfill({ json: {
      loggedIn: true, now, games: { farm: game }, accuracy: 0.75,
      week: { endsAt: now + 86_400_000, score: 0, tier: 0, tiers: [] }, party: { groups: [] },
      pending: posts.length === 1 ? pending : null, result: posts.length === 2 ? result : null,
    } });
  });
  await page.goto(farm);
  const tabs = page.locator(".farm-tabs");
  const open = tabs.getByRole("tab", { name: "Výzvy" });
  const challenges = page.locator(".farm-challenges");
  await open.click();
  const quiz = challenges.getByRole("tab", { name: "Kvíz" });
  await quiz.press("ArrowRight");
  await expect(challenges.getByRole("tab", { name: "Boss" })).toBeFocused();
  await expect(quiz).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(challenges.getByText(/Hladová vrána/)).toBeVisible();
  await challenges.getByRole("tab", { name: "Soutěž" }).click();
  await challenges.getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(challenges.getByText("Zatím tu nikdo není.")).toBeVisible();
  expect(boardRequests).toBe(2);

  await quiz.click();
  await challenges.getByRole("button", { name: /Dej mi otázku/ }).click();
  const question = challenges.locator(".challenge-question");
  await expect(question).toContainText(pending.q.prompt);
  await expect(question).toHaveCSS("animation-name", "none");
  await tabs.getByRole("tab", { name: "Pole" }).click();
  await expect(question).toBeHidden();
  await open.click();
  await expect(question).toBeVisible();
  await expectControlsToFit(challenges.locator("button:visible"), 360);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await question.getByRole("button", { name: "8", exact: true }).click();
  const status = challenges.getByRole("status");
  await expect(status).toContainText("Správně!");
  await expect(status).toContainText("12 mincí");
  await expect(status).not.toHaveCSS("animation-name", "none");
  await expect(page.locator(".farm-wallet dd").first()).toHaveText("72");
  expect(posts).toEqual([{ action: "ask", game: "farm" }, { action: "answer", choice: 1 }]);
});

for (const fallback of [false, true]) {
  test("Farma keeps the exit reachable while scrolling in " + (fallback ? "fallback" : "native") + " fullscreen", async ({ page }) => {
    await page.setViewportSize(fallback ? { width: 320, height: 640 } : { width: 1280, height: 720 });
    if (fallback) await page.addInitScript(() => {
      Object.defineProperty(Element.prototype, "requestFullscreen", { value: undefined, configurable: true });
    });
    await page.route(api, route => route.fulfill({ json: snapshot() }));
    await page.goto(farm);
    const frame = page.locator(".farm-page .fs-frame");
    const enter = frame.getByRole("button", { name: "Celá obrazovka" });
    const exit = frame.getByRole("button", { name: "Zavřít celou obrazovku" });
    const animals = frame.getByRole("tab", { name: "Zvířata" });
    await animals.click();
    await enter.click();
    await expect(exit).toBeVisible();
    await expect(frame).toHaveClass(/\bis-fs\b/);
    if (fallback) await expect(frame).toHaveClass(/is-fs-fallback/);
    else await expect.poll(() => frame.evaluate(el => document.fullscreenElement === el)).toBe(true);

    const pane = frame.locator(".fs-bar + div");
    const last = pane.getByRole("tabpanel", { name: "Zvířata" }).getByRole("article").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
    expect(await pane.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await expect(exit).toBeInViewport({ ratio: 0.95 });
    if (fallback) await page.keyboard.press("Escape");
    else await exit.click();
    await expect(enter).toBeVisible();
    await expect(frame).not.toHaveClass(/\bis-fs\b/);
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
    await expect(animals).toHaveAttribute("aria-selected", "true");
  });
}
