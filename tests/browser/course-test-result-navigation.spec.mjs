import { expect, test } from "@playwright/test";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
test.skip(!url, "Requires a disposable course fixture.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const slug = `result-navigation-${randomUUID()}`;
test.beforeAll(async () => {
  await db?.course.create({ data: {
    slug, title: "Test course", category: "ZAKLADNI", subject: "MATEMATIKA", published: true,
    questions: { create: [
      {
        prompt: "Fixture result question", options: ["Alpha", "Beta", "Gamma", "Delta"], correctIndex: 2,
        explanation: "Fixture result explanation", difficulty: 1, answers: [],
      },
      {
        prompt: "Fixture gaps: ___ and ___.", options: [], correctIndex: 0,
        explanation: "Fixture gap explanation", difficulty: 1, answers: ["first", "second"],
      },
    ] },
  } });
});
test.afterAll(async () => {
  if (!db) return;
  await db.course.deleteMany({ where: { slug } });
  await db.$disconnect();
});

test("course test sends focus to results and links to the first missed answer", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    document.documentElement.dataset.motion = "off";
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/opakovani", (route) => route.fulfill({ json: {} }));
  await page.goto(`/cs/kurzy/zakladni/${slug}/test/1`);

  const check = page.getByRole("button", { name: "Vyhodnotit test" });
  const result = page.getByRole("heading", { name: "Výsledek", exact: true });
  const jump = page.getByRole("link", { name: "Projít první nezvládnutou otázku" });
  await expect(check).toBeVisible();
  await expect(jump).toHaveCount(0);
  await check.focus();
  await page.keyboard.press("Enter");
  await expect(result).toBeFocused();
  await expect(result).toHaveAccessibleDescription(/0 \/ \d+.*Známka/);

  await page.keyboard.press("Tab");
  await expect(jump).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Otázka 1", exact: true })).toBeFocused();
  await expect(page).toHaveURL(/#course-test-first-missed$/);
  await expect(page.getByRole("button", { name: /Nový test/ })).toBeVisible();
});

test("course test counts filled answers without requiring completion before evaluation", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
  });
  const resultRequests = [];
  await page.route("**/api/opakovani", (route) => {
    resultRequests.push(route.request().postDataJSON());
    return route.fulfill({ json: {} });
  });
  await page.goto(`/cs/kurzy/zakladni/${slug}/test/1`);

  const check = page.getByRole("button", { name: "Vyhodnotit test" });
  const jump = page.getByRole("link", { name: "Přejít na první nedokončenou otázku" });
  const gaps = page.getByRole("textbox").and(page.locator(".course-test-gap"));
  await expect(check).toHaveAccessibleDescription("Zodpovězené otázky: 0 / 2");
  await page.getByRole("button", { name: "Alpha", exact: true }).click(); // selected index 0, even when incorrect
  await gaps.nth(1).fill("second"); // sparse first blank
  await gaps.nth(0).fill("   "); // whitespace does not count
  await expect(check).toHaveAccessibleDescription("Zodpovězené otázky: 1 / 2");
  const target = await gaps.nth(0).locator("xpath=../preceding-sibling::h2").getAttribute("id");
  await expect(jump).toHaveAttribute("href", `#${target}`);
  await jump.press("Enter");
  await expect(page.locator(`[id="${target}"]`)).toBeFocused();
  await gaps.nth(0).fill("wrong but filled");
  await expect(check).toHaveAccessibleDescription("Zodpovězené otázky: 2 / 2");
  await expect(jump).toHaveCount(0);
  await gaps.nth(1).clear();
  await expect(check).toHaveAccessibleDescription("Zodpovězené otázky: 1 / 2");
  await expect(check).toBeEnabled();
  expect(resultRequests).toHaveLength(0);
  await check.press("Enter");
  await expect(page.getByRole("heading", { name: "Výsledek", exact: true })).toBeFocused();
  await expect(jump).toHaveCount(0);
  await expect.poll(() => resultRequests.length).toBe(1);
  expect(resultRequests[0].results.map((r) => r.correct)).toEqual([false, false]);
});

test("completed tests can show only missed questions without changing the grade", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    document.documentElement.dataset.motion = "off";
  });
  const resultRequests = [];
  await page.route("**/api/opakovani", (route) => {
    resultRequests.push(route.request().postDataJSON());
    return route.fulfill({ json: {} });
  });
  await page.route("**/api/xp", (route) => route.fulfill({ json: {} }));
  await page.goto(`/cs/kurzy/zakladni/${slug}/test/1`);

  const check = page.getByRole("button", { name: "Vyhodnotit test" });
  const all = page.getByRole("radio", { name: "Všechny otázky" });
  const missed = page.getByRole("radio", { name: "Chybné a vynechané" });
  const questions = page.locator(".course-test-question");
  await expect(all).toHaveCount(0);
  await page.getByRole("button", { name: "Gamma", exact: true }).click();
  await check.press("Enter");
  await expect(all).toBeChecked();
  await expect(questions).toHaveCount(2);
  const originalMissed = await page.locator("#course-test-first-missed").textContent();

  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(missed).toBeFocused();
  await expect(missed).toBeChecked();
  await expect(questions).toHaveCount(1);
  await expect(questions.getByRole("heading")).toHaveText(originalMissed);
  await expect(questions).toContainText("Fixture gap explanation");
  await expect(page.getByText("Zobrazeno: 1 z 2")).toBeVisible();
  await expect(page.locator("#course-test-score")).toHaveText("1 / 2");

  await page.getByRole("link", { name: "Projít první nezvládnutou otázku" }).press("Enter");
  await expect(page.locator("#course-test-first-missed")).toBeFocused();
  await all.click();
  await expect(questions).toHaveCount(2);
  await expect(all).toBeChecked();
  await expect(page.getByText("Zobrazeno: 2 z 2")).toBeVisible();
  expect(resultRequests).toHaveLength(1);
  expect(resultRequests[0].results.map((r) => r.correct).sort()).toEqual([false, true]);
  await page.getByRole("button", { name: /Nový test/ }).click();
  await expect(check).toBeVisible();
  await expect(missed).toHaveCount(0);
});
