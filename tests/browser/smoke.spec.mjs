import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const id = randomUUID();
const email = `browser-${id}@example.test`;
const password = "Browser-regression-123";
const longAnswer = "Smoke wrong 3: This longer answer must stay readable and wrap without losing any of its words.";
let course, user, set;
const rooms = [];

test.beforeAll(async () => {
  user = await db.user.create({ data: { email, password: await bcrypt.hash(password, 10), name: "Browser smoke" } });
  course = await db.course.create({ data: {
    slug: `browser-${id}`, title: "Browser smoke course", category: "ZAKLADNI", subject: "MATEMATIKA", published: true,
    questions: { create: Array.from({ length: 10 }, (_, i) => ({ prompt: `Browser question ${i}: This question is long enough to wrap on a phone. Which of the four answers best explains the example above?`, options: ["Smoke correct", "Smoke wrong 1", "Smoke wrong 2", longAnswer], correctIndex: 0, explanation: "Smoke explanation", difficulty: 3, answers: [] })) },
  } });
  set = await db.questionSet.create({ data: { ownerId: user.id, title: "Browser live smoke", questions: [{ prompt: "Live smoke question", options: ["Live correct", "Live wrong 1", "Live wrong 2", "Live wrong 3"], correctIndex: 0, explanation: "Live explanation" }] } });
});
test.afterAll(async () => {
  await db.liveRoom.deleteMany({ where: { pin: { in: rooms } } });
  if (course) await db.course.delete({ where: { id: course.id } });
  if (user) await db.user.delete({ where: { id: user.id } });
  await db.$disconnect();
});
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test.describe("desktop arcade scaling", () => {
  test.use({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });

  for (const game of ["space-invaders", "pac-man"]) {
    test(`${game} fits the playfield and renders at the display resolution`, async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(Element.prototype, "requestFullscreen", { value: undefined, configurable: true });
      });
      await page.goto(`/cs/kurzy/zakladni/${course.slug}/kurz/3/hra/${game}`);
      await page.locator(".fs-intro .arena-btn").click();
      const canvas = page.locator('.fs-stage[data-intro="false"] canvas');
      await expect(canvas).toBeVisible();

      const expectSharpPlayfield = () => expect.poll(() => canvas.evaluate((el) => {
        const { width, height } = el.getBoundingClientRect();
        return Math.max(
          Math.abs(width - height * 640 / 420),
          Math.abs(el.width - width * devicePixelRatio),
          Math.abs(el.height - height * devicePixelRatio),
        );
      })).toBeLessThan(2);

      await expectSharpPlayfield();
      await page.getByRole("button", { name: /Celá obrazovka/ }).click();
      await expect(page.locator(".fs-frame")).toHaveClass(/is-fs-fallback/);
      await page.setViewportSize({ width: 1920, height: 900 });
      await expectSharpPlayfield();
    });
  }
});

test("Galaxy Defence gives time to read and keeps the arena still through pause", async ({ page }) => {
  await page.addInitScript(() => { window.__QUIZ_TEST__ = true; });
  await page.goto(`/cs/kurzy/zakladni/${course.slug}/kurz/3/hra/space-invaders`);
  const game = page.locator(".fs-game");
  const canvas = game.locator("canvas");
  const countdown = game.locator(".galaxy-countdown");
  await expect(game.locator(".galaxy-instructions")).toContainText("mezerník");
  await expect(game.locator(".galaxy-instructions")).toContainText("Enter");
  await game.locator(".fs-intro .arena-btn").click();
  await expect(countdown).toBeVisible();
  expect(await page.evaluate(() => window.__quizEngine.config.fireCooldown)).toBe(0.65);
  expect(await page.evaluate(() => window.__quizEngine.running)).toBe(false);
  await expect(game).toHaveCSS("overscroll-behavior-y", "contain");

  const playfield = await canvas.boundingBox();
  const isWheelPrevented = () => canvas.evaluate((el) =>
    !el.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true })),
  );
  const isPagingPrevented = () => game.evaluate((arena) =>
    ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].every((code) =>
      !arena.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true, cancelable: true })),
    ),
  );
  expect(await isPagingPrevented()).toBe(true);
  expect(await isWheelPrevented()).toBe(true);

  await page.keyboard.press("p");
  await expect(game).not.toHaveAttribute("data-contain-game-scroll");
  await expect(countdown).toBeHidden();
  await expect(game.locator(".galaxy-panel")).toContainText("mezerník");
  expect(await canvas.boundingBox()).toEqual(playfield);
  expect(await isPagingPrevented()).toBe(false);
  expect(await isWheelPrevented()).toBe(false);

  await page.keyboard.press("p");
  await expect(countdown).toBeVisible();
  await expect(countdown).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__quizEngine.running)).toBe(true);
  expect(await canvas.boundingBox()).toEqual(playfield);

  const next = game.getByRole("button", { name: /Další otázka/ });
  for (const [round, key] of [[1, "Space"], [2, "Enter"]]) {
    await page.evaluate(() => {
      const engine = window.__quizEngine;
      engine.setRunning(false);
      engine.cb.onHit(0, true);
    });
    await expect(next).toHaveAttribute("aria-keyshortcuts", "Enter Space");
    await game.locator(".galaxy-panel").dispatchEvent("keydown", { code: key, repeat: true });
    await expect(next).toBeVisible();
    await expect(async () => {
      if (await next.isVisible()) await page.keyboard.press(key);
      await expect(countdown).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 3000 });
    expect(await page.evaluate(() => window.__quizEngine.config.round)).toBe(round);
    await expect(countdown).toBeHidden();
  }
});

test("the arcade finish keeps replay, difficulty and purchases usable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.addInitScript((slug) => {
    localStorage.setItem(`game:${slug}`, JSON.stringify({ coins: 71 }));
  }, course.slug);
  await page.goto(`/cs/kurzy/zakladni/${course.slug}/kurz/3/hra/space-invaders`);
  const game = page.locator(".fs-game");
  await game.getByRole("button", { name: /Spustit hru/ }).click();
  await page.keyboard.press("p");
  await game.getByRole("button", { name: "Ukončit kolo" }).click();

  const result = game.locator(".game-result");
  await expect(result).toBeVisible();
  await expect(result.locator(".completion-journey")).toHaveCount(0);
  const replay = result.locator(".arcade-round-controls");
  await expect(replay.getByRole("link", { name: /Zpět na kurz/ })).toBeVisible();
  const difficulty = replay.getByRole("radio", { name: /Snadná/ });
  await expect(difficulty).toBeChecked();
  await difficulty.press("ArrowRight");
  await expect(replay.getByRole("radio", { name: /Střední/ })).toBeChecked();

  const fire = result.locator('[data-upgrade="fire"]');
  await expect(result.getByRole("button", { name: "Koupit · 80" })).toBeDisabled();
  await fire.getByRole("button", { name: "Koupit · 50" }).click();
  await expect(fire.locator("[data-filled]")).toHaveCount(1);
  await expect(result.locator(".arcade-upgrade-balance")).toContainText("21");
  expect(await result.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

  await replay.getByRole("button", { name: "Hrát znovu" }).click();
  await expect(result).toBeHidden();
  await expect(game).toHaveAttribute("data-phase", "playing");
  await expect(game.getByText("Životy: ❤️ 4", { exact: true })).toBeVisible();
});

test("course test cards fit at phone width and mark only the choices picked", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`/cs/kurzy/zakladni/${course.slug}/test/3`);
  const questions = page.locator(".course-test-question");
  const answer = questions.first().getByRole("button", { name: "Smoke correct", exact: true });
  const missed = questions.nth(1);
  const wrong = missed.getByRole("button", { name: longAnswer, exact: true });
  await expect(page.locator("header.course-test-panel")).toHaveCSS("border-top-left-radius", "9px");
  await expect(questions.first()).toHaveCSS("border-top-left-radius", "9px");
  await answer.click();
  await wrong.click();
  await expect(answer).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".course-test-option[data-result]")).toHaveCount(0);

  await page.getByRole("button", { name: "Vyhodnotit test" }).click();
  await expect(questions.first()).toHaveAttribute("data-answer", "correct");
  await expect(answer).toBeDisabled();
  await expect(answer).toHaveAttribute("data-result", "correct");
  await expect(answer).toHaveCSS("border-top-color", "rgb(126, 224, 176)");
  await expect(wrong).toHaveAttribute("data-result", "wrong");
  await expect(page.locator('.course-test-option[data-result="correct"]')).toHaveCount(1);
  await expect(missed.locator(".course-test-answer")).toContainText("Správně: Smoke correct");
  expect(await page.locator(".course-test-panel, .course-test-option").evaluateAll((cards) =>
    cards.every((card) => card.scrollWidth <= card.clientWidth),
  )).toBe(true);
  await expect(page.getByRole("button", { name: "Nový test (jiné otázky)" })).toBeVisible();
});

test.describe("touch arcade controls", () => {
  test.use({ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true });

  test("Galaxy Defence prevents touch panning across the game and its buttons", async ({ page }) => {
    await page.addInitScript(() => {
      const fillText = CanvasRenderingContext2D.prototype.fillText;
      window.arcadeLetters = {};
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (this.canvas.closest('.fs-stage[data-intro="false"]') && /^[A-D]$/.test(text)) {
          window.arcadeLetters[text] = args.length;
        }
        return fillText.call(this, text, ...args);
      };
    });
    await page.goto(`/cs/kurzy/zakladni/${course.slug}/kurz/3/hra/space-invaders`);
    const game = page.locator(".fs-game");
    await game.locator(".fs-intro .arena-btn").tap();
    await expect(game.locator(".fs-pad")).toBeVisible();
    await expect(game).toHaveCSS("touch-action", "pinch-zoom");
    await expect(game.locator("canvas")).toHaveCSS("touch-action", "none");
    const answers = game.locator(".game-answer-list");
    await expect(answers.getByText(longAnswer, { exact: true })).toHaveCSS("overflow-wrap", "anywhere");
    await expect.poll(() => page.evaluate(() => window.arcadeLetters)).toEqual({ A: 2, B: 2, C: 2, D: 2 });
    expect(await answers.evaluate((list) => {
      const rows = [...list.children].map((row) => row.getBoundingClientRect());
      return list.scrollWidth <= list.clientWidth &&
        rows.every((row, i) => i === 0 || (row.top > rows[i - 1].bottom && row.width === rows[0].width));
    })).toBe(true);
  });
});

test("login, quiz completion and sandbox preview work through the real app", async ({ page }) => {
  await page.goto("/cs/prihlaseni");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/cs\/kurzy/, { timeout: 20_000 });

  await page.goto("/cs/denni-kviz");
  await page.getByRole("button", { name: "Začít kvíz", exact: true }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("button", { name: /Smoke correct/ }).click();
    await page.getByRole("button", { name: i === 9 ? "Zobrazit výsledek" : "Další otázka", exact: true }).click();
  }
  await expect(page.getByText("Skóre: 10 / 10", { exact: true })).toBeVisible();
  expect(await db.dailyQuizResult.count({ where: { userId: user.id, score: 10 } })).toBe(1);

  await page.goto("/cs/code");
  await page.getByRole("tab", { name: "Čistý list" }).click();
  await expect(page.getByRole("combobox", { name: "Projekt" })).toHaveValue(/.+/);
  await page.getByRole("textbox", { name: "Kód souboru index.html", exact: true }).fill('<h1>Smoke preview</h1><script>document.body.dataset.ran="yes"</script>');
  const preview = page.frameLocator('iframe[title="Živý náhled"]');
  await expect(preview.getByRole("heading", { name: "Smoke preview" })).toBeVisible();
  await expect(preview.locator("body")).toHaveAttribute("data-ran", "yes");
  expect(await preview.locator("body").evaluate(() => {
    try { return !!window.parent.document.body; } catch { return false; }
  })).toBe(false);
});

test("live room guest can join and answer; host controls require a secret", async ({ page }) => {
  // Authenticate via the same credentials UI, then create a host room through its public API.
  await page.goto("/cs/prihlaseni");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/cs\/kurzy/, { timeout: 20_000 });
  const created = await page.request.post("/api/live/rooms", { data: { source: { type: "set", id: set.id, count: 1 }, mode: "QUIZ", settings: { seconds: 60 } } });
  expect(created.status()).toBe(200);
  const { pin, hostSecret } = await created.json();
  rooms.push(pin);
  const joined = await page.request.post(`/api/live/rooms/${pin}/join`, { data: { name: "Signed player" } });
  expect(joined.status()).toBe(200);
  const { token } = await joined.json();
  expect((await page.request.post(`/api/live/rooms/${pin}/control`, { data: { action: "next" } })).status()).toBe(401);
  const guest = await page.context().browser().newContext({ baseURL: new URL(page.url()).origin });
  try {
    await guest.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    const player = await guest.newPage();
    await player.goto(`/cs/hrat-spolecne/${pin}`);
    await player.getByPlaceholder("Jak ti máme říkat?").fill("Smoke guest");
    await player.getByRole("button", { name: "Připojit se", exact: true }).click();
    await expect.poll(() => db.livePlayer.count({ where: { room: { pin } } })).toBe(2);
    expect((await page.request.post(`/api/live/rooms/${pin}/control`, { headers: { "x-host-secret": hostSecret }, data: { action: "next" } })).status()).toBe(200);
    expect((await page.request.post(`/api/live/rooms/${pin}/answer`, { headers: { "x-player-token": token }, data: { choice: 0 } })).status()).toBe(200);
    await player.getByRole("button", { name: /Live correct/ }).click();
    await expect.poll(() => db.liveAnswer.count({ where: { room: { pin }, correct: true } })).toBe(2);
    expect((await page.request.post(`/api/live/rooms/${pin}/control`, { headers: { "x-host-secret": hostSecret }, data: { action: "end" } })).status()).toBe(200);
    const views = await Promise.all(Array.from({ length: 8 }, () => page.request.get(`/api/live/rooms/${pin}`, { headers: { "x-player-token": token } })));
    expect(views.every((r) => r.status() === 200)).toBe(true);
    expect(await db.xpEvent.count({ where: { userId: user.id, source: "live-verified" } })).toBe(1);
    expect(await db.pointTransaction.count({ where: { userId: user.id, reason: "Živá hra" } })).toBe(1);
  } finally {
    await guest.close();
  }
});

test("proxy rejects cross-origin JSON and form mutations before authentication", async ({ request }) => {
  expect((await request.post("/api/shop", { headers: { origin: "https://evil.test" }, data: {} })).status()).toBe(403);
  expect((await request.post("/api/skola", { form: { name: "Evil school" } })).status()).toBe(415);
});
