import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
test.skip(!url, "Subject previews require a disposable browser-test database.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const fixtureId = randomUUID();
const categories = [
  ["zakladni", "ZAKLADNI", "#ffc933"],
  ["stredni", "STREDNI", "#ff8a6b"],
  ["prijimacky", "PRIJIMACKY", "#8fd0ff"],
  ["maturita", "MATURITA", "#7ee0b0"],
];
const courses = categories.flatMap(([, category]) =>
  ["CESTINA", "MATEMATIKA", "FYZIKA", "PRIRODOPIS"].map((subject) => ({
    slug: `subject-preview-${fixtureId}-${category.toLowerCase()}-${subject.toLowerCase()}`,
    title: `Subject preview ${subject}`,
    category,
    subject,
    published: true,
  })),
);
test.beforeAll(async () => { await db.course.createMany({ data: courses }); });
test.afterAll(async () => {
  await db.course.deleteMany({ where: { slug: { in: courses.map((course) => course.slug) } } });
  await db.$disconnect();
});

const path = "/cs/kurzy/zakladni";
const activePreview = ".sb-preview-stack[data-on] .sb-preview:last-child";
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});
for (const [slug, , accent] of categories) {
  test(`${slug} shares the catalog controls and preloads its first hover`, async ({ page }) => {
    const art = "/home/subjects/cestina-bg-v1.webp";
    const requested = page.waitForRequest((request) => new URL(request.url()).pathname === art);
    await page.goto(`/cs/kurzy/${slug}`);
    await requested;
    const search = page.locator(".catalog-search-field");
    await expect(search).toBeVisible();
    expect(await search.evaluate((el) => getComputedStyle(el).getPropertyValue("--catalog-accent").trim())).toBe(accent);
    await expect(page.locator(`link[rel="preload"][as="image"][href="${art}"]`)).toHaveCount(1);

    const czech = page.locator('.sc-card[href*="predmet=cestina"]');
    const preview = page.locator(activePreview);
    await czech.hover();
    await expect(preview).toHaveAttribute("src", art);
    expect(new URL(page.url()).searchParams.has("predmet")).toBe(false);
    await page.mouse.move(5, 5);
    await expect(preview).toHaveCount(0);
    await expect(page.locator(".pbd--night-forest")).toBeVisible();
  });
}

test("subject previews preserve the displayed art while loading and after filter navigation", async ({ page }) => {
  const art = "**/home/subjects/prirodopis-bg-v1.webp";
  let release;
  const ready = new Promise((resolve) => { release = resolve; });
  await page.route(art, async (route) => {
    await ready;
    await route.continue();
  });
  const requested = page.waitForRequest(art);
  try {
    await page.goto(`${path}?predmet=matematika`, { waitUntil: "domcontentloaded" });
    await requested;
    const math = page.locator('.sc-card[href*="predmet=matematika"]');
    const physics = page.locator('.sc-card[href*="predmet=fyzika"]');
    const selected = page.locator(".sb-selected");
    const preview = page.locator(activePreview);
    await expect(math).toHaveAttribute("aria-current", "page");
    await expect(selected).toHaveAttribute("src", /matematika-bg/);

    await physics.hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/);
    await page.locator('.sc-card[href*="predmet=prirodopis"]').hover();
    await expect(preview).toHaveAttribute("src", /fyzika-bg/);
    const paused = await page.addStyleTag({ content: '.sb-preview[src*="prirodopis-bg"] { animation-play-state: paused; }' });
    release();
    await expect(preview).toHaveAttribute("src", /prirodopis-bg/);
    await expect(preview).toHaveCSS("opacity", "0");
    await expect(page.locator('.sb-preview[src*="fyzika-bg"]')).toHaveCSS("opacity", "1");
    await paused.evaluate((style) => style.remove());
    await expect(page.locator(".sb-preview")).toHaveCount(1);

    await math.hover();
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
    await expect(selected).toHaveAttribute("src", /fyzika-bg/);
    await expect(preview).toHaveCount(0);

    await page.locator(".sc-all").click();
    await expect(selected).toHaveCount(0);
    await math.hover();
    await expect(preview).toHaveAttribute("src", /matematika-bg/);
  } finally {
    release();
  }
});
