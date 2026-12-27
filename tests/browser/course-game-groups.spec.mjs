import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
test.skip(!url, "Requires a disposable course fixture.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const slug = `game-groups-${randomUUID()}`;

test.beforeAll(async () => {
  const options = [
    ["červená", "modrá", "zelená", "fialová"],
    ["jablko", "hruška", "banán", "malina"],
    ["slunce", "měsíc", "hvězda", "kometa"],
    ["stromek", "zahrada", "krajina", "louka"],
    ["tramvaj", "autobus", "letadlo", "motorka"],
  ];
  await db?.course.create({ data: {
    slug, title: "Kurz pro výběr her", category: "ZAKLADNI", subject: "MATEMATIKA", grade: 3, description: "Výběr & procvičování", published: true,
    levels: { create: { title: "Úroveň 1", order: 1, published: true } },
    questions: { create: options.map((choices, index) => ({
      prompt: `Zkušební otázka ${index + 1}`, options: choices, correctIndex: 0,
      explanation: "Zkušební vysvětlení", difficulty: 1, answers: [],
    })) },
  } });
});

test.afterAll(async () => {
  if (!db) return;
  await db.course.deleteMany({ where: { slug } });
  await db.$disconnect();
});

test("course game group jumps focus the matching heading on a phone", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/cs/kurzy/zakladni/${slug}/kurz/1`);
  const navigation = page.locator(".sw-game-groups");
  const classic = navigation.getByRole("link", { name: /Klasické hry/ });
  await expect(navigation.getByRole("link")).toHaveCount(2);
  await classic.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#kurz-hry-classic$/);
  await expect(page.getByRole("heading", { name: /Klasické hry/ })).toBeFocused();
  await expect(page.locator("section[data-kind='classic'] .sw-game-link").first()).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/kurz\/1$/);
});

test("answering practice is not needed to return to the same filtered catalog", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const category = "/cs/kurzy/zakladni";
  const overview = `${category}/${slug}`;
  const suffix = `?${new URLSearchParams({ predmet: "matematika", trida: "3", q: "výběr & procvičování" })}`;
  const results = `${category}${suffix}#vyber-kurzu`;
  const expectPath = (expected) => expect(page).toHaveURL(url => url.pathname + url.search + url.hash === expected);
  await page.goto(results);
  const card = page.locator(`.course-paper[href^="${overview}"]`);
  await card.press("Enter");
  await expectPath(overview + suffix);
  await expect(page.getByRole("list", { name: "Filtry katalogu" })).toContainText("výběr & procvičování");

  await page.locator('[data-kind="test"] .sw-stage a.sw-stage-link').first().press("Enter");
  await expectPath(`${overview}/test/1${suffix}`);
  const exitTest = page.locator(`.course-test a[href^="${overview}"]`);
  await expect(exitTest).toHaveAttribute("href", overview + suffix);
  await exitTest.press("Enter");
  await expectPath(overview + suffix);

  await page.locator('[data-kind="kurz"] .sw-stage a.sw-stage-link').first().press("Enter");
  await expectPath(`${overview}/kurz/1${suffix}`);
  const game = page.locator('.sw-sec[data-kind="action"] a.sw-game-link').first();
  const gameHref = await game.getAttribute("href");
  expect(gameHref).toContain(`/kurz/1/hra/`);
  expect(gameHref.endsWith(suffix)).toBe(true);
  await game.press("Enter");
  await expectPath(gameHref);
  await page.goBack();
  await expectPath(`${overview}/kurz/1${suffix}`);
  await game.press("Enter");
  const exitGame = page.locator(`.game-page-toolbar a[href^="${overview}"]`);
  await expect(exitGame).toHaveAttribute("href", `${overview}/kurz/1${suffix}`);
  await exitGame.press("Enter");
  await expectPath(`${overview}/kurz/1${suffix}`);
  await page.locator(".sw-back").press("Enter");
  await expectPath(overview + suffix);
  await page.getByRole("link", { name: "Zpět na výsledky", exact: true }).press("Enter");
  await expectPath(results);
  await expect(page.getByRole("searchbox")).toHaveValue("výběr & procvičování");
  await expect(card).toBeVisible();
});
