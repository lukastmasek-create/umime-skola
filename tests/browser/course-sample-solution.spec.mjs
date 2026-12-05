import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

// Run with NODE_OPTIONS="--require=${PWD}/tests/browser/fixtures/course-section-navigation.cjs".
const synthetic = process.env.NODE_OPTIONS?.includes("course-section-navigation.cjs");
const url = process.env.TEST_DATABASE_URL;
test.skip(!synthetic && !url, "Requires a disposable course fixture.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = !synthetic && url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const slug = synthetic ? "fixture-disclosure" : `sample-solution-${randomUUID()}`;
const path = `/kurzy/zakladni/${slug}`;
test.beforeAll(async () => {
  await db?.course.create({ data: {
    slug, title: "Test course", category: "ZAKLADNI", subject: "MATEMATIKA", published: true,
    questions: { create: {
      prompt: "Fixture sample prompt", options: ["Alpha", "Beta", "Gamma", "Delta"], correctIndex: 2,
      explanation: "Fixture solution detail", answers: [],
    } },
  } });
});
test.afterAll(async () => {
  if (!db) return;
  await db.course.deleteMany({ where: { slug } });
  await db.$disconnect();
});

for (const [locale, width, sampleName, show, hide, touch] of [
  ["cs", 320, "Ukázková otázka", "Zobrazit řešení", "Skrýt řešení", true],
  ["fr", 390, "Question d’exemple", "Afficher la solution", "Masquer la solution", false],
]) {
  test.describe(locale, () => {
    test.use({ hasTouch: touch, reducedMotion: "reduce" });

    test("the answer stays hidden until a choice and the solution can still be toggled", async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (touch) await page.addInitScript(() => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
      });
      await page.goto(`/${locale}${path}`);
      const sample = page.locator("details.sw-sample");
      const sampleControl = sample.locator(":scope > summary");
      const answer = page.getByText("Fixture solution detail", { exact: false });
      await expect(sampleControl).toHaveText(sampleName);
      await expect(answer).toBeHidden();
      await sampleControl.press("Enter");
      const prompt = page.getByText("Fixture sample prompt");
      await expect(prompt).toBeVisible();
      const solution = sample.locator(".sw-sample-solution");
      const correct = sample.getByRole("button", { name: "Gamma", exact: true });
      await expect(solution).toHaveCount(0);
      await expect(answer).toHaveCount(0);
      await expect(sample.locator("[data-result]")).toHaveCount(0);
      await expect(correct).toBeEnabled();

      if (touch) await correct.tap();
      else await correct.press("Space");
      await expect(correct).toHaveAttribute("data-result", "correct");
      await expect(solution).toHaveJSProperty("open", true);
      await expect(answer).toBeVisible();

      const summary = solution.locator("summary");
      await expect(summary).toContainText(hide, { useInnerText: true });
      const box = await summary.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (touch) {
        await summary.tap({ position: { x: box.width - 8, y: box.height / 2 } });
      } else {
        await summary.press("Space");
        await expect(summary).toBeFocused();
        await expect(summary).toHaveCSS("outline-style", "solid");
      }
      await expect(summary).toContainText(show, { useInnerText: true });
      await expect(answer).toBeHidden();
      await summary.press("Enter");
      await expect(summary).toContainText(hide, { useInnerText: true });
      await expect(answer).toBeVisible();
      await expect(prompt).toBeVisible();
    });
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the sample opens without revealing the answer", async ({ page }) => {
    await page.goto(`/cs${path}`);
    const sample = page.locator("details.sw-sample");
    await sample.locator(":scope > summary").press("Enter");
    await expect(sample.getByText("Fixture sample prompt")).toBeVisible();
    await expect(sample.getByRole("button", { name: "Gamma", exact: true })).toBeDisabled();
    await expect(sample.locator(".sw-sample-solution, [data-result]")).toHaveCount(0);
  });
});

test("sample answers open the explanation and distinguish a wrong pick from the right answer", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(`/cs${path}`);
  const sample = page.locator("details.sw-sample");
  await sample.locator(":scope > summary").press("Enter");
  const wrong = sample.getByRole("button", { name: "Alpha", exact: true });
  const right = sample.getByRole("button", { name: "Gamma", exact: true });
  const solution = sample.locator(".sw-sample-solution");

  await wrong.click();
  await expect(wrong).toHaveAttribute("aria-pressed", "true");
  await expect(wrong).toHaveAttribute("data-result", "wrong");
  await expect(right).toHaveAttribute("data-result", "correct");
  await expect(wrong).toHaveCSS("animation-name", "sw-sample-shake");
  expect(await wrong.locator(".sw-sample-ripple").evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe("sw-sample-ripple");
  await expect(solution).toHaveJSProperty("open", true);
  await expect(solution.locator(".sw-sample-feedback")).toHaveCSS("animation-name", "sw-sample-reveal");
  await expect(solution.getByText("Správná odpověď: Gamma", { exact: true })).toBeVisible();
  await expect(solution.getByText("Proč to tak je", { exact: true })).toBeVisible();
  await expect(solution.getByText("Fixture solution detail", { exact: true })).toBeVisible();
  await expect(sample.getByRole("status")).toContainText("Správná odpověď: Gamma");

  await solution.locator("summary").press("Enter");
  await expect(solution).toHaveJSProperty("open", false);
  await right.press("Space");
  await expect(right).toHaveAttribute("aria-pressed", "true");
  await expect(right).toHaveAttribute("data-result", "correct");
  await expect(wrong).toHaveAttribute("aria-pressed", "false");
  await expect(wrong).not.toHaveAttribute("data-result", "wrong");
  await expect(right).toHaveCSS("animation-name", "sw-sample-rebound");
  await expect(solution).toHaveJSProperty("open", true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(right).toHaveCSS("animation-name", "none");
  await expect(solution.getByText("Fixture solution detail", { exact: true })).toBeVisible();
});
