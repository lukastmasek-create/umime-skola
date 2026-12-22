import { test, expect } from "@playwright/test";

const index = "/cs/materialy";

test("the Materials grade chooser opens existing topic sections", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(index);

  const filters = page.getByRole("navigation", { name: "Vyber učivo podle třídy" });
  const scope = filters.getByRole("link", { name: "4.–6. třída", exact: true });
  const all = filters.getByRole("link", { name: "Všechny předměty", exact: true });
  const math = page.locator(".materials-index .px-card").filter({ hasText: "Matematika" });
  const subjects = page.locator(".materials-subject-list");
  await expect(subjects).toHaveRole("list");
  expect(await subjects.getByRole("listitem").count()).toBeGreaterThan(0);
  expect(await subjects.getByRole("listitem").count()).toBe(await subjects.getByRole("link").count());
  await expect(all).toHaveAttribute("aria-current", "page");
  await expect(math).toHaveAttribute("href", index + "/matematika");
  await scope.focus();
  await page.keyboard.press("Enter");
  await expect(scope).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/^Zobrazená témata: \d/)).toBeVisible();
  await expect(math).toHaveAttribute("href", index + "/matematika?uroven=2#uroven-2");
  await math.click();
  await expect(page).toHaveURL(/\/materialy\/matematika\?uroven=2#uroven-2$/);
  await expect(page.locator("#uroven-2")).toBeVisible();
  const contextualBack = page.locator(".materials-band-back");
  await expect(contextualBack).toHaveText("← Zpět na výběr předmětu: 4.–6. třída");
  await expect(contextualBack).toHaveAttribute("href", index + "?uroven=2#materialy-podle-tridy");
  await contextualBack.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/materialy\?uroven=2#materialy-podle-tridy$/);
  await expect(scope).toHaveAttribute("aria-current", "page");
  await all.click();
  await expect(math).toHaveAttribute("href", index + "/matematika");
  await page.goto(index + "?uroven=2&uroven=3");
  await expect(all).toHaveAttribute("aria-current", "page");
});

test("only an available explicit grade enables a contextual subject link", async ({ page }) => {
  const subject = index + "/matematika";
  const back = page.locator(".materials-subject-back");
  for (const suffix of ["#uroven-2", "?uroven=02#uroven-2", "?uroven=2&uroven=3#uroven-2", "?uroven=9"]) {
    await page.goto(subject + suffix);
    await expect(back).toHaveAttribute("href", index);
    await expect(page.locator(".materials-band-back")).toHaveCount(0);
  }
  await page.goto(index + "/fyzika?uroven=4");
  await expect(page.locator("#uroven-4")).toHaveCount(0);
  await expect(back).toHaveAttribute("href", index);
});

test("scoped Materials return works without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(index + "?uroven=2#materialy-podle-tridy");
    await page.locator(".materials-index .px-card").filter({ hasText: "Matematika" }).click();
    await expect(page.locator("#uroven-2")).toBeVisible();
    await page.locator(".materials-topic-grid").getByRole("link", { name: /^Zlomky\b/ }).press("Enter");
    await expect(page).toHaveURL(/\/matematika\/zlomky-zaklad\?uroven=2$/);
    await expect(page.locator(".materials-trail-index")).toHaveText("Materiály · 4.–6. třída");
    await page.locator(".materials-trail").getByRole("link", { name: "Matematika", exact: true }).press("Enter");
    await expect(page).toHaveURL(/\/matematika\?uroven=2#uroven-2$/);
    await page.locator(".materials-band-back").click();
    await expect(page.getByRole("link", { name: "4.–6. třída", exact: true })).toHaveAttribute("aria-current", "page");
  } finally {
    await context.close();
  }
});

test("explicit grade survives cross-band lesson navigation without changing the lesson anchor or canonical", async ({ page }) => {
  const subject = index + "/matematika";
  const filter = index + "?uroven=2#materialy-podle-tridy";
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(subject + "?uroven=2#uroven-2");
  await page.locator('.materials-topic-grid a[href*="/procenta-uvod"]').click();
  await expect(page).toHaveURL(/\/procenta-uvod\?uroven=2$/);
  await page.locator('.materials-page-links a[href*="/cela-racionalni-cisla"]').click();
  await expect(page).toHaveURL(/\/cela-racionalni-cisla\?uroven=2$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/cs\/materialy\/matematika\/cela-racionalni-cisla$/);
  await expect(page.locator(".materials-trail-index")).toHaveAttribute("href", filter);
  await page.locator(".materials-trail").getByRole("link", { name: "Matematika", exact: true }).click();
  await expect(page).toHaveURL(/\/matematika\?uroven=2#uroven-3$/);
  await expect(page.locator(".materials-subject-back")).toHaveAttribute("href", filter);
});

test("direct and invalid lesson scopes keep clean navigation", async ({ page }) => {
  for (const suffix of ["", "?uroven=02", "?uroven=2&uroven=2", "?uroven=9"]) {
    await page.goto(index + "/matematika/zlomky-zaklad" + suffix);
    await expect(page.locator(".materials-trail-index")).toHaveAttribute("href", index);
    await expect(page.locator(".materials-trail").getByRole("link", { name: "Matematika", exact: true })).toHaveAttribute("href", index + "/matematika#uroven-2");
    await expect(page.locator('.materials-page-links a[href*="/desetinna-cisla"]')).toHaveAttribute("href", index + "/matematika/desetinna-cisla");
  }
  await page.goto(index + "/fyzika/fyzikalni-veliciny?uroven=4");
  await expect(page.locator(".materials-trail-index")).toHaveAttribute("href", index);
  await expect(page.locator(".materials-trail").getByRole("link", { name: "Fyzika", exact: true })).toHaveAttribute("href", index + "/fyzika#uroven-2");
});


test("Czech lesson text keeps its language in a localized Materials interface", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  for (const locale of ["en", "cs"]) {
    await page.goto(`/${locale}/materialy/matematika/zlomky-zaklad`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const lesson = page.locator("article.materials-reading");
    await expect(lesson.locator("h1")).toHaveAttribute("lang", "cs");
    await expect(lesson.locator(".materials-lead")).toHaveAttribute("lang", "cs");
    await expect(lesson.locator("aside ul")).toHaveAttribute("lang", "cs");

    const uiLanguages = await lesson.locator(
      ".materials-trail-index, #obsah-tematu, aside h2",
    ).evaluateAll(nodes => nodes.map(node => node.closest("[lang]")?.getAttribute("lang")));
    expect(uiLanguages).toEqual([locale, locale, locale]);

    const firstSection = lesson.locator('.materials-contents a[href="#sekce-1"]');
    await expect(firstSection).toHaveAttribute("lang", "cs");
    const heading = lesson.locator("#sekce-1");
    await expect(heading).toHaveAttribute("lang", "cs");
    await expect(heading).toHaveText(await firstSection.innerText());
    await firstSection.press("Enter");
    await expect(page).toHaveURL(/#sekce-1$/);
    await expect(heading).toBeFocused();
  }
});
