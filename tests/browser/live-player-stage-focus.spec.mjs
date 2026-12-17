import { expect, test } from "@playwright/test";

const pin = "051234";

async function openRoom(page, { status = "LOBBY", mode = "QUIZ", gestures = false } = {}) {
  let round = 0;
  let polls = 0;
  let writes = 0;
  await page.addInitScript((pin) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem(`live-player-${pin}`, JSON.stringify({ token: "fixture-player", name: "Ada" }));
  }, pin);
  await page.route("**/api/live/**", async (route) => {
    if (route.request().method() !== "GET") {
      writes++;
      return route.fulfill({ status: 405 });
    }
    if (!route.request().url().endsWith(`/rooms/${pin}`)) return route.fulfill({ status: 404 });
    polls++;
    return route.fulfill({ json: {
      serverNow: Date.now(), pin, title: "Test lobby", mode, status, role: "player",
      settings: { seconds: 20, raceTarget: 5, durationMin: 5, lives: 3, companionGesturesEnabled: gestures },
      counts: { players: 2, answered: 0 }, total: 3, endsAt: null,
      leaderboard: [{ id: "fixture-peer", name: "Peer", avatar: null, score: 0, gold: 0, progress: 0 }],
      question: status === "QUESTION" || status === "REVEAL" ? {
        index: round, prompt: `Question ${round + 1}`, options: ["Alpha", "Beta", "Gamma", "Delta"],
        startedAt: null, seconds: null, ...(status === "REVEAL" ? { correctIndex: 0 } : {}),
      } : null,
      me: { id: "ada", name: "Ada", choice: null, answeredCurrent: false, correct: null, score: 0, streak: 0, rank: 1, lastPoints: 0, lives: 3 },
    } });
  });
  await page.goto(`/cs/hrat-spolecne/${pin}`);
  return {
    stage(nextStatus, index = round) { status = nextStatus; round = index; },
    disableGestures() { gestures = false; },
    polls: () => polls,
    writes: () => writes,
    card: page.locator(".lr-room .refresh-game-question"),
    outside: page.locator(".game-page-toolbar").getByRole("button", { name: "Celá obrazovka" }),
    result: page.locator(".lr-room .game-result-hero h1"),
  };
}

test("keyboard focus follows real synchronized rounds and results, not repeats or reveal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { stage, polls, writes, card, result } = await openRoom(page);
  await expect(page.getByRole("heading", { name: "Test lobby" })).toBeVisible();

  stage("QUESTION");
  const heading = card.getByRole("heading");
  await expect(heading).toHaveText("Question 1");
  await expect(heading).toBeFocused();
  await expect(heading).toHaveAccessibleDescription(/1.*3/);
  await page.keyboard.press("Tab");
  const second = card.getByRole("button", { name: "Beta", exact: true });
  await expect(card.getByRole("button", { name: "Alpha", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const before = polls();
  await expect.poll(polls).toBeGreaterThan(before);
  await expect(second).toBeFocused();

  stage("REVEAL");
  await expect(card.getByRole("status")).not.toBeEmpty();
  await expect(heading).not.toBeFocused();
  stage("QUESTION", 1);
  await expect(heading).toHaveText("Question 2");
  await expect(heading).toBeFocused();

  stage("ENDED");
  await expect(result).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".game-result-actions").getByRole("link")).toBeFocused();
  expect(writes()).toBe(0);
});

test("mounting mid-round and advancing while on the room toolbar do not steal focus", async ({ page }) => {
  const { stage, card, outside, result, writes } = await openRoom(page, { status: "QUESTION", mode: "SURVIVAL" });
  const heading = card.getByRole("heading");
  await expect(heading).toBeVisible();
  await expect(heading).not.toBeFocused();
  await outside.focus();
  stage("QUESTION", 1);
  await expect(heading).toHaveText("Question 2");
  await expect(outside).toBeFocused();
  stage("ENDED", 1);
  await expect(result).toBeVisible();
  await expect(outside).toBeFocused();
  expect(writes()).toBe(0);
});


test("a removed gesture control and an outside pointer interaction do not send focus to the quiz", async ({ page }) => {
  const { stage, disableGestures, card, outside, writes } = await openRoom(page, { gestures: true });
  const gestures = page.locator(".live-peer-picker summary");
  await expect(gestures).toBeVisible();
  await gestures.focus();
  disableGestures();
  stage("QUESTION");
  await expect(gestures).toHaveCount(0);
  const heading = card.getByRole("heading");
  await expect(heading).toHaveText("Question 1");
  await expect(heading).not.toBeFocused();

  // Re-enter the game with the keyboard, then click blank space in the toolbar.
  await card.getByRole("button", { name: "Alpha", exact: true }).focus();
  await outside.evaluate((button) => {
    const toolbar = button.parentElement;
    toolbar.style.paddingBottom = "40px";
  });
  const toolbar = page.locator(".game-page-toolbar");
  const box = await toolbar.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 4);
  stage("QUESTION", 1);
  await expect(heading).toHaveText("Question 2");
  await expect(heading).not.toBeFocused();

  await card.getByRole("button", { name: "Alpha", exact: true }).focus();
  stage("QUESTION", 2);
  await expect(heading).toHaveText("Question 3");
  await expect(heading).toBeFocused();
  expect(writes()).toBe(0);
});
