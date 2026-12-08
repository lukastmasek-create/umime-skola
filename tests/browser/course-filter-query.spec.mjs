import { test, expect } from "@playwright/test";

for (const [locale, width] of [["cs", 390], ["en", 1280]]) {
  test(`course grade links retain the applied query in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    const query = "sčítání & dělení";
    await page.goto(`/${locale}/kurzy/zakladni?q=${encodeURIComponent(query)}`);
    const grades = page.locator(".gs-nav");
    const grade = grades.locator('a[href*="trida=3"]');
    const allGrades = grades.getByRole("link").first();
    const href = await grade.getAttribute("href");
    expect(new URL(href, page.url()).searchParams.get("q")).toBe(query);
    await grade.focus();
    await page.keyboard.press("Enter");
    await expect(grade).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);

    await allGrades.click();
    await expect(allGrades).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);
    expect(new URL(page.url()).searchParams.has("trida")).toBe(false);

    await page.goBack();
    await expect(grade).toHaveAttribute("aria-current", "page");
    expect(new URL(page.url()).searchParams.get("q")).toBe(query);
  });
}

test("search field reflects the query on Back and Forward", async ({ page }) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Course search requires a disposable browser-test database.");
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/kurzy/zakladni?q=zlomky");
  const field = page.getByRole("searchbox");
  const grades = page.locator(".gs-nav");
  const thirdGrade = grades.locator('a[href*="trida=3"]');
  const allGrades = grades.getByRole("link").first();
  async function check(query, grade) {
    await expect.poll(() => Object.fromEntries(new URL(page.url()).searchParams)).toEqual(grade ? { q: query, trida: grade } : { q: query });
    await expect(field).toHaveValue(query);
    await expect(grade ? thirdGrade : allGrades).toHaveAttribute("aria-current", "page");
  }
  await check("zlomky");
  await thirdGrade.click();
  await check("zlomky", "3");
  await field.fill("rovnice");
  await check("rovnice", "3");
  await page.goBack();
  await check("zlomky");
  await page.goForward();
  await check("rovnice", "3");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("native course search keeps the current subject, grade and results anchor", async ({ page }) => {
    test.skip(!process.env.TEST_DATABASE_URL, "Course search requires a disposable browser-test database.");
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto("/cs/kurzy/zakladni?predmet=matematika&trida=3&q=zlomky");
    const field = page.getByRole("searchbox");
    await expect(field).toHaveValue("zlomky");
    const term = "rovnice & závorky";
    await field.fill(term);
    await field.press("Enter");
    await expect.poll(() => Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
      predmet: "matematika", trida: "3", q: term,
    });
    expect(new URL(page.url()).hash).toBe("#vyber-kurzu");
    await expect(field).toHaveValue(term);
    await expect(page.locator('.gs-nav a[aria-current="page"]')).toHaveAttribute("href", /trida=3/);
    const subject = page.locator('.sc-nav a.sc-card[href*="predmet=matematika"]');
    await expect(subject).toHaveAttribute("aria-current", "page");
    await expect(subject).toHaveAttribute("href", /predmet=matematika/);
  });
});

test.describe("empty course search", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 900 }, hasTouch: true });
  test("clear search restores courses without dropping the selected subject or grade", async ({ page }) => {
    test.skip(!process.env.TEST_DATABASE_URL, "Course search requires a disposable browser-test database.");
    const filters = "predmet=matematika&trida=3";
    const term = "zz-no-course-match-8414";
    await page.goto(`/cs/kurzy/zakladni?${filters}&q=${term}#vyber-kurzu`);
    const field = page.getByRole("searchbox");
    const clear = page.getByRole("link", { name: "Vymazat hledání" });
    await expect(field).toHaveValue(term);
    await expect(clear).toHaveAttribute("href", `/cs/kurzy/zakladni?${filters}#vyber-kurzu`);
    expect((await clear.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await clear.tap();
    await expect(page).toHaveURL(url => url.search === `?${filters}` && url.hash === "#vyber-kurzu");
    await expect(field).toHaveValue("");
    await expect(clear).toHaveCount(0);
    await expect(page.locator("#vyber-kurzu .course-paper").first()).toBeVisible();
    await page.goBack();
    await expect(field).toHaveValue(term);
    await expect(clear).toBeVisible();
  });
});

test("Japanese input searches the catalog only after composition commits", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Driving an input method through CDP requires Chromium.");
  test.skip(!process.env.TEST_DATABASE_URL, "Course search requires a disposable browser-test database.");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/ja/kurzy/zakladni?predmet=matematika&trida=3&q=zlomky");
  const field = page.getByRole("searchbox");
  await expect(field).toHaveValue("zlomky");
  await field.focus();
  await field.press("ControlOrMeta+a");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.imeSetComposition", { text: "すう", selectionStart: 2, selectionEnd: 2 });
  await expect(field).toHaveValue("すう");
  // Allow the ordinary catalog debounce to elapse while the IME is open.
  await page.waitForTimeout(500);
  expect(new URL(page.url()).searchParams.get("q")).toBe("zlomky");
  await cdp.send("Input.insertText", { text: "数学" });
  await expect.poll(() => Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
    predmet: "matematika", trida: "3", q: "数学",
  });
  await expect(page).toHaveURL(/#vyber-kurzu$/);
  await expect(field).toBeFocused();
});
