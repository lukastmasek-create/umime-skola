import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
});

test("the homepage guide stays on the homepage when navigating to Courses", async ({ page }) => {
  await page.goto("/cs");
  const trigger = page.locator(".home-guide-trigger, .page-guide-trigger");
  const guide = page.locator(".page-guide-dialog, .home-guide-dialog");
  await expect(trigger).toHaveCount(1);
  await expect(page.locator(".home-panorama .home-guide-trigger")).toBeVisible();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(guide).toHaveAccessibleName("Kde začít?");
  await expect(guide.getByRole("link")).toHaveCount(3);
  await guide.locator('a[href="/cs/kurzy"]').click();

  await expect(page).toHaveURL(/\/cs\/kurzy$/);
  await expect(page.locator("#obsah h1").first()).toBeVisible();
  await expect(guide).toHaveCount(0);
  await expect(trigger).toHaveCount(0);
  await page.goBack();
  await expect(page.locator(".home-panorama .home-guide-trigger")).toBeVisible();
});

test("course categories and templates do not show the site guide", async ({ page }) => {
  const paths = [
    "/cs/kurzy/zakladni?predmet=matematika#vyber-kurzu",
    "/cs/kurzy/stredni",
    "/cs/kurzy/prijimacky",
    "/cs/kurzy/maturita",
    "/fr/kurzy/sablony",
  ];
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("#obsah h1").first()).toBeVisible();
    await expect(page.locator(".home-guide-trigger, .page-guide-trigger, .page-guide-dialog")).toHaveCount(0);
  }
});

test("a course, its level, test and game do not show the site guide", async ({ page }) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Course detail and game routes require the sample course dataset.");
  const course = "/cs/kurzy/zakladni/zlomky";
  for (const suffix of ["", "/kurz/1", "/test/1", "/kurz/1/hra/blesk"]) {
    const response = await page.goto(course + suffix);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("#obsah").first()).toBeVisible();
    await expect(page.locator(".home-guide-trigger, .page-guide-trigger, .page-guide-dialog")).toHaveCount(0);
  }
});

for (const [width, height] of [[320, 568], [490, 260]]) {
  test(`the French guide stays usable with large text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("fontSize", "large");
      localStorage.setItem("umime:last-course", JSON.stringify({
        category: "zakladni", course: "zlomky", kind: "kurz", difficulty: 4,
        title: "Les fractions équivalentes et les dénominateurs communs", at: Date.now(),
      }));
    });
    await page.goto("/fr");
    const trigger = page.locator(".home-guide-trigger");
    await trigger.click();
    const guide = page.getByRole("dialog");
    await expect(guide).toBeInViewport({ ratio: 1 });
    const close = guide.getByRole("button", { name: "Fermer" });
    await expect(close).toBeFocused();
    const links = guide.getByRole("link");
    await expect(links.first()).toHaveAttribute("href", "/fr/kurzy/zakladni/zlomky/kurz/4");
    await page.evaluate(() => document.fonts.ready);
    const overflow = await guide.locator("h2, button, a").evaluateAll(items => items.filter(item => {
      const { left, right } = item.getBoundingClientRect();
      return left < 0 || right > innerWidth + 1 || item.scrollWidth > item.clientWidth + 1;
    }).map(item => item.innerText));
    expect(overflow).toEqual([]);
    for (const link of await links.all()) {
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
    }
    await expect(close).toBeInViewport({ ratio: 1 });
    await close.click();
    await expect(trigger).toBeFocused();
  });
}

test("the multiplayer guide jumps to the actual room-code input", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cs/hrat-spolecne");
  await page.locator(".page-guide-trigger").click();
  await page.getByRole("dialog").locator('a[href="#live-pin"]').click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#live-pin")).toBeFocused();
  await expect(page.locator("#live-pin")).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() =>
    document.querySelector("#live-pin").getBoundingClientRect().top -
    document.querySelector(".site-header").getBoundingClientRect().bottom
  )).toBeGreaterThanOrEqual(0);
});
