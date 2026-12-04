import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
test.skip(!url, "Subject previews require a disposable browser-test database.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const fixtureId = randomUUID();
const courses = ["MATEMATIKA", "FYZIKA", "PRIRODOPIS"].map((subject) => ({
  slug: `subject-preview-${fixtureId}-${subject.toLowerCase()}`,
  title: `Subject preview ${subject}`,
  category: "ZAKLADNI",
  subject,
  published: true,
}));
test.beforeAll(async () => { await db.course.createMany({ data: courses }); });
test.afterAll(async () => {
  await db.course.deleteMany({ where: { slug: { in: courses.map((course) => course.slug) } } });
  await db.$disconnect();
});

const path = "/cs/kurzy/zakladni";
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});
for (const direct of [true, false]) {
  test(`subject card previews after ${direct ? "direct load" : "changing filters"}`, async ({ page }) => {
    await page.goto(direct ? `${path}?predmet=matematika` : path);
    const math = page.locator('.sc-card[href*="predmet=matematika"]');
    const physics = page.locator('.sc-card[href*="predmet=fyzika"]');
    const preview = page.locator(".sb-bg .sb-preview[data-on]");
    if (!direct) {
      await physics.hover();
      await expect(page.locator(".sb-bg")).toHaveCount(0);
      await math.click();
    }
    await expect(math).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".sb-bg > img").first()).toHaveAttribute("src", /matematika-bg/);
    await physics.hover();
    await math.hover();
    await page.waitForTimeout(600);
    await expect(page.locator(".sb-bg .sb-preview")).toHaveCount(0);
    await physics.hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/, { timeout: 3500 });
    expect(new URL(page.url()).searchParams.get("predmet")).toBe("matematika");
    if (direct) {
      const art = "**/home/subjects/prirodopis-bg-v1.webp";
      let release;
      const ready = new Promise((resolve) => { release = resolve; });
      await page.route(art, async (route) => {
        await ready;
        await route.continue();
      });
      const requested = page.waitForRequest(art);
      try {
        await page.locator('.sc-card[href*="predmet=prirodopis"]').hover();
        await requested;
        await expect(preview).toHaveAttribute("src", /fyzika-bg/);
      } finally {
        release();
      }
      await expect(preview).toHaveAttribute("src", /prirodopis-bg/);
    }
    await page.mouse.move(5, 5);
    await expect(preview).toHaveCount(0);
    await math.focus();
    const subjectCards = page.locator(".sc-card");
    for (let remaining = await subjectCards.count(); remaining > 0; remaining--) {
      await page.keyboard.press("Tab");
      if (await physics.evaluate((link) => link === document.activeElement)) break;
    }
    await expect(physics).toBeFocused();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/);
    await page.keyboard.press("Enter");
    await expect(physics).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".sb-bg > img").first()).toHaveAttribute("src", /fyzika-bg/);
    await expect(page.locator(".sb-bg .sb-preview")).toHaveCount(0);
    await page.locator(".sc-all").click();
    await expect(page.locator(".sb-bg")).toHaveCount(0);
    await math.click();
    await expect(math).toHaveAttribute("aria-current", "page");
    await physics.hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/, { timeout: 3500 });
  });
}
