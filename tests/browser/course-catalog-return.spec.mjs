import { expect, test } from "@playwright/test";

const state = new URLSearchParams({ predmet: "matematika", trida: "3", q: "rovnice & závorky" }).toString();
const category = "/cs/kurzy/zakladni";
const course = `${category}/rovnice`;
const results = `${category}?${state}#vyber-kurzu`;
const returnLink = (page, base = category) =>
  page.getByRole("main").locator(`a[href^="${base}"]`).first();

for (const javaScriptEnabled of [true, false]) {
  test.describe(`catalogue return with JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 390, height: 900 } });
    test("return from the course restores the catalogue view", async ({ page }) => {
      test.skip(!process.env.TEST_DATABASE_URL, "Requires a disposable course fixture.");
      await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
      await page.goto(results);
      const card = page.locator('#vyber-kurzu a.course-paper').filter({ hasText: "Rovnice & závorky" });
      await expect(card).toBeVisible();
      await card.press("Enter");
      await expect(page.getByRole("heading", { name: "Rovnice & závorky" })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${course}$`));
      await expect(returnLink(page)).toHaveAttribute("href", results);
      await returnLink(page).press("Enter");
      await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === results);
      await expect(page.getByRole("searchbox")).toHaveValue("rovnice & závorky");
      await expect(page.locator(".sb-page")).toHaveAttribute("data-subject", "matematika");
      await expect(page.locator('.catalog-grade-list [aria-current="page"]')).toHaveAttribute("href", /trida=3/);
    });
  });
}

test("a missing or direct course only carries recognized catalogue state", async ({ page }) => {
  await page.goto(`${category}/course-fixture-not-found?predmet=unknown&trida=400&q=x&q=y&next=https%3A%2F%2Fexample.test`);
  await expect(returnLink(page)).toHaveAttribute("href", category);
  await page.goto(`${category}/course-fixture-not-found?trida=3`);
  await expect(returnLink(page)).toHaveAttribute("href", `${category}?trida=3#vyber-kurzu`);
  await page.goto(course);
  await expect(returnLink(page)).toHaveAttribute("href", category);
});
