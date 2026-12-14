import { test, expect } from "@playwright/test";
import * as base from "../../src/lib/idle/base.ts";
import * as city from "../../src/lib/idle/city.ts";
import * as pets from "../../src/lib/idle/pets.ts";
import * as economy from "../../src/lib/idle/economy.ts";
import { DAILY_LEARN, WEEKLY_LEARN } from "../../src/lib/idle/hub.ts";

const games = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"];
test.use({ viewport: { width: 320, height: 760 }, hasTouch: true, reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await page.route("**/api/stale-hry/**", route => route.fulfill({ status: 401, json: { error: "login-required" } }));
  for (const url of ["**/api/stale-hry/vyzvy*", "**/api/profil?summary=1"]) {
    await page.route(url, route => route.fulfill({ json: { loggedIn: false } }));
  }
});

// Check individual targets: a page-level scrollWidth misses controls clipped by an inner frame.
async function expectFit(page, selector) {
  await page.evaluate(() => document.fonts.ready);
  const controls = page.locator(selector).filter({ visible: true });
  await expect(controls.first()).toBeVisible();
  const clipped = await controls.evaluateAll(nodes => nodes.filter(el => {
    const rect = el.getBoundingClientRect();
    const frame = el.closest(".fs-inner, .game-library-card")?.getBoundingClientRect();
    return rect.left < Math.max(0, frame?.left ?? 0) - 1
      || rect.right > Math.min(innerWidth, frame?.right ?? innerWidth) + 1
      || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
      || rect.width < 44 || rect.height < 44;
  }).map(el => el.textContent.trim().slice(0, 100) || el.tagName));
  expect(clipped, "Clipped or undersized targets on " + page.url()).toEqual([]);
}

test("all five worlds open from the French catalog and return by keyboard", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "light");
    Object.defineProperty(Element.prototype, "requestFullscreen", { value: undefined, configurable: true });
  });
  const catalog = "/fr/stale-hry";
  await page.goto(catalog);
  await expect(page.locator("html")).toHaveAttribute("data-font-size", "large");
  await expect(page.locator(".game-library-card")).toHaveCount(games.length);
  for (const width of [1280, 768, 360, 320]) {
    await page.setViewportSize({ width, height: 760 });
    await expectFit(page, ".game-library-nav a, a.game-library-card");
  }

  for (const slug of games) {
    const path = catalog + "/" + slug;
    const card = page.locator(`a.game-library-card[href="${path}"]`);
    await expect(card).toHaveAccessibleName(/\S/);
    await card.press("Enter");
    await expect(page).toHaveURL(path);
    const login = page.locator('.game-shell a[href^="/fr/prihlaseni"]');
    await expect(login).toHaveAttribute("href", "/fr/prihlaseni?next=" + encodeURIComponent(path));
    await expectFit(page, ".game-page-toolbar > :is(a, button), .game-shell a[href*='prihlaseni']");
    const back = page.locator(".game-page-toolbar > a");
    await expect(back).toHaveAttribute("href", catalog);
    await back.press("Tab");
    await expect(page.locator(".game-page-toolbar > button")).toBeFocused();
    await page.keyboard.press("Enter");
    const exit = page.locator(".is-fs .fs-bar > button");
    await expect(exit).toBeInViewport({ ratio: 0.99 });
    await expectFit(page, ".is-fs .fs-bar > :is(a, button)");
    await page.keyboard.press("Escape");
    await back.press("Enter");
    await expect(page).toHaveURL(catalog);
  }
});

test("a daily quest can be claimed from the catalog on a small phone", async ({ page }) => {
  const posts = [];
  await page.route("**/api/stale-hry/prehled", route => {
    if (route.request().method() === "POST") posts.push(route.request().postDataJSON());
    const claimed = posts.length > 0;
    return route.fulfill({ json: {
      points: claimed ? DAILY_LEARN.reward : 0, reward: claimed ? DAILY_LEARN.reward : undefined,
      daily: [{ ...DAILY_LEARN, progress: DAILY_LEARN.target, done: true, claimed }],
      weekly: [{ ...WEEKLY_LEARN, progress: 1, done: false, claimed: false }], achievements: [],
    } });
  });
  await page.goto("/cs/stale-hry");
  await page.locator('a[href="#quests"]').tap();
  const hub = page.locator("#quests");
  const ready = hub.getByRole("button", { name: "Vybrat", exact: true });
  await expect(ready).toBeVisible();
  await expectFit(page, "#quests button");
  await ready.tap();
  await expect(hub.getByText("Vybráno")).toBeVisible();
  await hub.getByRole("button", { name: /Týdenní/ }).tap();
  await expect(hub.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  expect(posts).toEqual([{ action: "claim", kind: "daily", id: DAILY_LEARN.id }]);
});

test("Základna keeps the board aligned with touch placement after switching tabs", async ({ page }) => {
  let state = base.startState(Date.now());
  const posts = [];
  await page.route("**/api/stale-hry/zakladna", route => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      posts.push(body);
      const built = base.buildMany(state, body.items, { level: 1, points: 0 });
      if (built.ok) state = built.state;
    }
    return route.fulfill({ json: {
      state, level: 1, points: 0, now: Date.now(), bonus: base.NO_BONUS, stats: base.computeBase(state), idle: [],
    } });
  });
  await page.goto("/cs/stale-hry/zakladna");
  await page.getByRole("tab", { name: /Flotila/ }).tap();
  await page.getByRole("tab", { name: "Stavba" }).tap();
  const solar = page.getByRole("button", { name: /Solární panely/ });
  await solar.tap();
  await expect(solar).toHaveAttribute("aria-pressed", "true");
  await expectFit(page, ".game-shell canvas[aria-label], .game-shell [role=tab], .game-shell button[aria-pressed]");
  const board = page.locator(".game-shell canvas[aria-label]");
  const rect = await board.boundingBox();
  expect(Math.abs(rect.width - rect.height)).toBeLessThan(2);
  // Tap the middle of cell (8, 6), immediately above the two-cell command module.
  await board.tap({ position: { x: rect.width * 8.5 / base.BASE_SIZE, y: rect.height * 6.5 / base.BASE_SIZE } });
  await expect.poll(() => posts).toEqual([{ action: "build", items: [{ id: "solar", x: 7, y: 6, rot: 0 }] }]);
  expect(state.codex).toContain("solar");
});

test("Mazlíčci lets a new player adopt a kitten and play without double-submitting", async ({ page }) => {
  let state = pets.emptyState(Date.now());
  const posts = [];
  await page.route("**/api/stale-hry/mazlicci", route => {
    const now = Date.now();
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      posts.push(body);
      const next = body.action === "adopt" ? pets.adopt(state, body.species, 0) : pets.play(state, now);
      if (next.ok) state = next.state;
    }
    return route.fulfill({ json: {
      state, now, points: 0, accessories: [], learningBonus: 0, incomePerHour: pets.currentIncomePerHour(state, 0),
      offlineCapHours: pets.offlineCapHours(state), level: state.active ? pets.levelInfo(state.pets[state.active].growth) : null,
    } });
  });
  await page.goto("/cs/stale-hry/mazlicci");
  const pick = page.getByRole("button", { name: /Vzít si ho/ }).first();
  await expect(pick).toBeVisible();
  await expectFit(page, ".game-shell section button");
  await pick.tap();
  const play = page.getByRole("button", { name: /Hrát si/ });
  await expect(play).toBeEnabled();
  await expectFit(page, ".game-shell [role=tab], .game-shell section button");
  await play.tap();
  await expect(play).toHaveAccessibleName(/Za \d+ s/);
  await expect(play).toBeDisabled();
  expect(posts).toEqual([{ action: "adopt", species: "cat" }, { action: "play" }]);
});

test("Ekonomika starts a new character and all eight sections stay reachable", async ({ page }) => {
  let state = economy.emptyState(Date.now());
  const posts = [];
  await page.route("**/api/stale-hry/ekonomika", route => {
    const now = Date.now();
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      posts.push(body);
      const created = economy.createCharacter(state, body, now);
      if (created.ok) state = created.state;
    }
    return route.fulfill({ json: {
      state, now, points: 0, learning: 0, rates: economy.rates(state, now), netWorth: economy.netWorth(state, now),
      arbitrage: { spread: economy.arbitrageSpread(now), limit: economy.arbitrageLimit(state) }, eduCost: economy.eduCost(state.edu),
    } });
  });
  await page.route("**/api/stale-hry/ekonomika/zebricek", route => route.fulfill({ json: { top: [], me: null } }));
  await page.goto("/cs/stale-hry/ekonomika");
  const start = page.getByRole("button", { name: /Začít hrát/ });
  await expect(start).toBeDisabled();
  await page.getByRole("textbox", { name: /Jméno/ }).fill("Leontýna");
  await expectFit(page, ".eco-create button, .eco-create input");
  await start.tap();
  const tabs = page.locator(".eco-tabs").getByRole("tab");
  await expect(tabs).toHaveCount(8);
  expect(posts).toEqual([expect.objectContaining({ action: "create", name: "Leontýna" })]);
  for (const tab of await tabs.all()) {
    await tab.tap();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expectFit(page, ".eco-tabs [role=tab]");
  }
});

test("Město brings the map back after picking a building on a narrow phone", async ({ page }) => {
  let state = city.startState(Date.now());
  const posts = [];
  await page.route("**/api/stale-hry/mesto", route => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      posts.push(body);
      const built = city.buildMany(state, body.items, { level: 1, points: 0 });
      if (built.ok) state = built.state;
    }
    return route.fulfill({ json: {
      state, level: 1, points: 0, now: Date.now(), revision: posts.length + 1, owned: [], learningBonus: 0,
    } });
  });
  await page.goto("/fr/stale-hry/mesto");
  await page.getByRole("tab", { name: "Logements" }).tap();
  const cottage = page.getByRole("button", { name: /Petite maisonnette/ });
  await expect(cottage).toBeEnabled();
  await expectFit(page, ".city-palette button, .city-tools button, .city-camera button");
  await cottage.tap();
  const map = page.locator(".idle-city-map canvas");
  await expect(map).toBeInViewport({ ratio: 0.9 });
  await page.getByRole("button", { name: "Recentrer" }).tap();
  const rect = await map.boundingBox();
  // At phone zoom (0.4) the tile just above the central street is 32 × 0.4px to the right.
  await map.tap({ position: { x: rect.width / 2 + 32 * 0.4, y: rect.height / 2 } });
  await expect.poll(() => posts).toEqual([{ action: "build", items: [{ id: "cottage", x: 14, y: 13, rot: 0 }] }]);
});
