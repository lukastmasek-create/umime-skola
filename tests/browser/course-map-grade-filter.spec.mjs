import { expect, test } from "@playwright/test";

test.skip(!process.env.TEST_DATABASE_URL, "Requires courses in the disposable browser-test database.");

test("course map keeps status filters and counts within the selected grade", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/opakovani?map=1", (route) => route.fulfill({ json: { loggedIn: false, courses: {} } }));
  await page.goto("/cs/mapa");

  const grade = page.getByRole("combobox", { name: "Třída", exact: true });
  const result = page.getByRole("status").filter({ hasText: "Kurzy na mapě:" });
  const globalCount = await result.textContent();
  const review = page.locator('main .refresh-map a[href="/cs/opakovani"]');
  await expect(review).toHaveAttribute("href", "/cs/opakovani");
  const values = await grade.locator("option").evaluateAll((options) => options.map((o) => o.value).filter(Boolean));
  expect(values.length).toBeGreaterThan(1);

  const rows = page.locator(".refresh-map h2 button[aria-expanded]");
  const open = page.locator('.refresh-map h2 button[aria-expanded="true"]');
  await expect(rows.first()).toHaveAttribute("aria-expanded", "false");
  await rows.first().click();
  await expect(open).toHaveCount(1);
  await grade.selectOption(values[0]);
  await expect(open).toHaveCount(0);
  const gradeCount = await result.textContent();
  expect(Number(gradeCount.split(": ").at(-1))).toBeLessThan(Number(globalCount.split(": ").at(-1)));
  const status = page.getByRole("group", { name: "Stav kurzu" });
  const mastered = status.getByRole("button", { name: /^Zvládnutý/ });
  await mastered.focus();
  await page.keyboard.press("Enter");
  await expect(mastered).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: "Tomuto filtru neodpovídá žádný kurz." })).toBeVisible();
  await expect(grade).toHaveValue(values[0]);

  await status.getByRole("button", { name: /^Všechny kurzy/ }).click();
  await expect(result).toHaveText(gradeCount);
  await expect(open).toHaveCount(0);
  await grade.selectOption("");
  await expect(result).toHaveText(globalCount);
  await expect(open).toHaveCount(0);
});

test("map waits for an explicit subject choice and links to the real review page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.setViewportSize({ width: 390, height: 844 });
  let release;
  const progress = new Promise((resolve) => { release = resolve; });
  await page.route(/\/api\/opakovani(?:\?|$)/, async (route) => {
    if (new URL(route.request().url()).searchParams.has("map")) {
      await progress;
      return route.fulfill({ json: { loggedIn: true, due: 3, courses: {} } });
    }
    return route.fulfill({ json: { loggedIn: false } });
  });
  await page.goto("/cs/mapa", { waitUntil: "domcontentloaded" });
  const map = page.locator("main .refresh-map");
  const rows = map.locator("h2 button[aria-expanded]");
  const opened = map.locator('h2 button[aria-expanded="true"]');
  const tabs = page.getByRole("navigation", { name: "Mapa / Opakování" });
  await expect(tabs.getByRole("link", { name: "Mapa" })).toHaveAttribute("aria-current", "page");
  await expect(rows.first()).toBeVisible();
  await expect(opened).toHaveCount(0);
  release();
  await expect(map.getByRole("link", { name: "Opakování (3)" })).toBeVisible();
  await expect(opened).toHaveCount(0);
  await expect(map.getByRole("region")).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await rows.first().press("Enter");
  await expect(opened).toHaveCount(1);
  await expect(map.getByRole("region").getByRole("link").first()).toBeInViewport();
  await expect(rows.first()).toBeFocused();
  await rows.first().press("Space");
  await expect(opened).toHaveCount(0);
  await expect(map.getByRole("region")).toHaveCount(0);

  // Leave via the review tab with a subject open; the next map visit is fresh.
  await rows.last().click();
  await expect(rows.last()).toHaveAttribute("aria-expanded", "true");
  await expect(map.getByRole("region").getByRole("link").first()).toBeInViewport();
  await tabs.getByRole("link", { name: "Opakování" }).click();
  await expect(page).toHaveURL(/\/cs\/opakovani$/);
  await expect(tabs.getByRole("link", { name: "Opakování" })).toHaveAttribute("aria-current", "page");
  await tabs.getByRole("link", { name: "Mapa" }).press("Enter");
  await expect(page).toHaveURL(/\/cs\/mapa$/);
  await expect(rows.first()).toBeVisible();
  await expect(opened).toHaveCount(0);
});
