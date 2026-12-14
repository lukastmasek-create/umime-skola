import { test, expect } from "@playwright/test";

const cityUrl = "/cs/stale-hry/mesto";
const api = "**/api/stale-hry/mesto";
const step = { x: 14, y: 14 };

function snapshot({ revision = 1, roadIntact = true, level = 2, coins = 560 } = {}) {
  const now = Date.now();
  const street = Array.from({ length: 28 }, (_, x) => ["road", x, 14, 0])
    .filter(([, x]) => roadIntact || x !== step.x);
  return {
    revision, now, level, points: 200, learningBonus: 0, owned: [],
    state: {
      v: 1, size: 28, coins, totalEarned: 0, lastSeen: now,
      items: [...street, ["cottage", 11, 13, 0], ["bus_stop", 12, 13, 0],
        ["bus_stop", 16, 13, 0], ["school", 17, 12, 0]],
    },
  };
}

async function setup(page) {
  await page.route("**/api/stale-hry/vyzvy*", route => route.fulfill({ json: {} }));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: {} }));
  // The actual canvas path is deterministic under either motion preference.
  await page.emulateMedia({ reducedMotion: "reduce" });
}

function panel(page) {
  return page.locator("section[data-route-status]");
}

async function tapStreetAtCenter(page) {
  await page.getByRole("button", { name: /Vycentrovat/ }).click();
  const canvas = page.locator(".idle-city-map canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("The city canvas is not visible.");
  const zoom = Math.max(0.4, Math.min(1, box.width / (28 * 64 * 0.62)));
  // (14.5, 14.5), the centre of the road tile (14, 14), projected on the isometric canvas.
  await canvas.click({ position: { x: box.width / 2, y: box.height / 2 + 16 * zoom } });
}

test("Linka 1 stays readable on a narrow phone and its overlay toggles without saving", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await setup(page);
  let writes = 0;
  await page.route(api, route => {
    if (route.request().method() === "POST") writes++;
    return route.fulfill({ json: snapshot() });
  });
  await page.goto(cityUrl);
  const card = panel(page);
  await expect(card).toHaveAttribute("data-route-status", "running");
  await expect(card.getByRole("heading", { name: /Linka 1/ })).toBeVisible();
  const overlay = card.getByRole("button", { name: "Trasa na mapě" });
  await overlay.focus();
  const initial = await overlay.getAttribute("aria-pressed");
  await overlay.press("Space");
  await expect(overlay).toHaveAttribute("aria-pressed", initial === "true" ? "false" : "true");
  await expect(overlay).toBeFocused();
  await expect(card).toHaveAttribute("data-route-status", "running");
  expect(writes).toBe(0);
  expect(await card.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= innerWidth;
  })).toBeTruthy();
});

test("Linka 1 is introduced at level two without changing an older save", async ({ page }) => {
  await setup(page);
  await page.route(api, route => route.fulfill({ json: snapshot({ level: 1 }) }));
  await page.goto(cityUrl);
  await expect(panel(page)).toHaveAttribute("data-route-status", "locked");
  await expect(panel(page).getByRole("button", { name: "Trasa na mapě" })).toHaveCount(0);
});

test("moving from a running route to a broken road survives an older poll and a reload", async ({ page }) => {
  await setup(page);
  await page.clock.install();
  let resolvePoll;
  const pollRelease = new Promise(resolve => { resolvePoll = resolve; });
  let firstPollStarted = false;
  let reads = 0;
  let saved = snapshot();
  const writes = [];
  let old = null;
  await page.route(api, async route => {
    const request = route.request();
    if (request.method() === "POST") {
      const action = request.postDataJSON();
      writes.push(action);
      saved = snapshot({ revision: saved.revision + 1, roadIntact: action.action === "build" });
      return route.fulfill({ json: { ...saved, info: action.action === "build" ? { placed: 1 } : { removed: 1 } } });
    }
    if (++reads !== 2) return route.fulfill({ json: saved });
    old = saved;
    firstPollStarted = true;
    await pollRelease;
    await route.fulfill({ json: old });
  });
  try {
    await page.goto(cityUrl);
    await expect(panel(page)).toHaveAttribute("data-route-status", "running");
    await page.clock.fastForward(60_100);
    await expect.poll(() => firstPollStarted).toBe(true);
    await page.getByRole("button", { name: /Zbourat/ }).click();
    await tapStreetAtCenter(page);
    await expect.poll(() => writes.length).toBe(1);
    expect(writes[0]).toEqual({ action: "demolish", tiles: [step] });
    await expect(panel(page)).toHaveAttribute("data-route-status", "disconnected");
    const delivered = page.waitForResponse(response => response.request().method() === "GET" && response.url().endsWith("/api/stale-hry/mesto"));
    resolvePoll();
    await (await delivered).finished();
    await page.clock.runFor(100);
    await expect(panel(page)).toHaveAttribute("data-route-status", "disconnected");
    await page.reload();
    await expect(panel(page)).toHaveAttribute("data-route-status", "disconnected");
    await page.getByRole("tab", { name: "Silnice" }).click();
    await page.getByRole("button").filter({ has: page.getByText("Silnice", { exact: true }) }).click();
    await tapStreetAtCenter(page);
    await expect.poll(() => writes.length).toBe(2);
    expect(writes[1]).toEqual({ action: "build", items: [{ id: "road", ...step, rot: 0 }] });
    await expect(panel(page)).toHaveAttribute("data-route-status", "running");
  } finally {
    resolvePoll();
  }
});

test("a failed optimistic demolition rolls back when the recovery read is unavailable", async ({ page }) => {
  await setup(page);
  let writes = 0;
  let reads = 0;
  await page.route(api, route => {
    if (route.request().method() === "POST") {
      writes++;
      return route.fulfill({ status: 503, json: { error: "unavailable" } });
    }
    return ++reads === 1 ? route.fulfill({ json: snapshot() })
      : route.fulfill({ status: 503, json: { error: "unavailable" } });
  });
  await page.goto(cityUrl);
  await expect(panel(page)).toHaveAttribute("data-route-status", "running");
  await page.getByRole("button", { name: /Zbourat/ }).click();
  await tapStreetAtCenter(page);
  await expect.poll(() => reads).toBeGreaterThanOrEqual(2);
  await expect(panel(page)).toHaveAttribute("data-route-status", "running");
  expect(writes).toBe(1);
});
