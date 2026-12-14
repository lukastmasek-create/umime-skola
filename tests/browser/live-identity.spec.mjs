import { test, expect } from "@playwright/test";

const pin = "861243";
const path = `/cs/hrat-spolecne/${pin}`;
const endpoint = `**/api/live/rooms/${pin}`;
const key = `live-player-${pin}`;
const prompt = "Které dva dílky tvoří polovinu?";
const revoked = "Nemáš k tomu oprávnění. Připoj se znovu.";

function response(name, status) {
  const player = { id: name, name, avatar: null, score: 0, progress: 0, gold: 0 };
  return {
    serverNow: Date.now(), pin, title: "Test", mode: "QUIZ", status, role: "player",
    settings: { seconds: 20, raceTarget: 3, durationMin: 3, lives: 3, companionGesturesEnabled: false },
    total: 1, endsAt: null, counts: { players: 1, answered: 1 }, leaderboard: [player],
    question: status === "REVEAL"
      ? { index: 0, prompt, options: ["Čtvrtiny", "Osminky"], correctIndex: 0, startedAt: Date.now(), seconds: 20 }
      : null,
    me: { ...player, rank: 1, streak: 0, answeredCurrent: true, choice: 1, correct: false, lastPoints: 0, chests: 0 },
  };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem(key, JSON.stringify({ token: "A", name: "První" }));
  }, key);
});

test("Stejný PIN a role: při změně hráče zmizí soukromé opakování ještě před odpovědí serveru", async ({ page, context }) => {
  let first = true;
  let release;
  const delayed = new Promise((resolve) => { release = resolve; });
  await page.route(endpoint, async (route) => {
    if (route.request().headers()["x-player-token"] === "B") {
      await delayed;
      return route.fulfill({ status: 401, json: { error: "unauthorized" } });
    }
    const status = first ? "REVEAL" : "ENDED";
    first = false;
    return route.fulfill({ json: response("První", status) });
  });
  await page.goto(path);
  const review = page.locator(".lr-practice");
  await review.locator("summary").click();
  await expect(review).toContainText(prompt);

  // Skutečná událost storage z druhé karty, bez volání vnitřních funkcí aplikace.
  const second = await context.newPage();
  await second.route("**/session-test", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
  await second.goto("/session-test");
  const poll = page.waitForRequest((r) => r.url().endsWith("/api/live/rooms/" + pin) && r.headers()["x-player-token"] === "B");
  await second.evaluate((key) => localStorage.setItem(key, JSON.stringify({ token: "B", name: "Druhý" })), key);
  await poll;
  try {
    await expect(review).toHaveCount(0);
    await expect(page.locator(".game-shell")).not.toContainText("První");
    await expect(page.locator(".game-shell")).toContainText("Načítám…");
  } finally {
    release();
  }
  await expect(page.locator(".game-shell")).toContainText(revoked);
  await expect(page.locator(".game-shell")).not.toContainText(prompt);
});

test("Přechodná chyba nezruší hru, ale 401 odstraní i poslední platný pohled", async ({ page }) => {
  let reads = 0;
  await page.route(endpoint, (route) => {
    reads++;
    if (reads === 1) return route.fulfill({ json: response("První", "REVEAL") });
    if (reads === 2) return route.fulfill({ status: 503, json: { error: "unavailable" } });
    return route.fulfill({ status: 401, json: { error: "unauthorized" } });
  });
  const outage = page.waitForResponse((r) => r.url().endsWith("/api/live/rooms/" + pin) && r.status() === 503);
  await page.goto(path);
  await outage;
  const game = page.locator(".game-shell");
  await expect(game).toContainText(prompt);
  await expect(game).toContainText(revoked);
  await expect(game).not.toContainText(prompt);
  await expect(game).not.toContainText("První");
});
