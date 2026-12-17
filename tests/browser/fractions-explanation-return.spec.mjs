import { expect, test } from "@playwright/test";

const course = "/cs/kurzy/zakladni/mat-zlomky-pocitani";
const lesson = "/cs/materialy/matematika/zlomky-zaklad";
const scope = "?predmet=matematika&trida=5&q=zlomky";
const contextual = `${lesson}${scope}&zKurzu=mat-zlomky-pocitani#sekce-3`;
const explanationName = "Sčítání a odčítání zlomků";
const returnName = "Zpět na procvičování zlomků";

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
}));

test("the Czech fractions course links to the worked steps and back to the scoped practice levels", async ({ page }) => {
  await page.goto(course + scope);
  const explanation = page.getByRole("link", { name: explanationName, exact: true });
  await expect(explanation).toHaveAttribute("href", contextual);
  await explanation.press("Enter");
  await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === contextual);
  await expect(page.locator("#sekce-3")).toHaveText("Sčítání a odčítání");
  await expect(page.locator("#sekce-3")).toBeInViewport();

  const back = page.getByRole("link", { name: returnName });
  await expect(back).toHaveAttribute("href", course + scope + "#kurzy-kurzu");
  await back.press("Enter");
  await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === course + scope + "#kurzy-kurzu");
  await expect(page.locator("#kurzy-kurzu")).toBeInViewport();
  await expect(page.locator(".sw-back")).toHaveAttribute("href", "/cs/kurzy/zakladni" + scope + "#vyber-kurzu");
  await page.goBack();
  await expect(back).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("plain, foreign locale and invalid return requests do not receive a practice return", async ({ page }) => {
  for (const path of [
    lesson,
    lesson + "?zKurzu=https%3A%2F%2Fexample.invalid",
    contextual.replace("#", "&zKurzu=mat-zlomky-pocitani#"),
    contextual.replace("/cs/", "/en/"),
  ]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: returnName })).toHaveCount(0);
  }
  await page.goto(course.replace("/cs/", "/en/"));
  await expect(page.locator(".sw-study-bridge")).toHaveCount(0);
});

test.describe("native links without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("invalid catalog state is dropped, not carried back", async ({ page }) => {
    await page.goto(lesson + "?zKurzu=mat-zlomky-pocitani&predmet=bad&trida=99&q=x&q=y#sekce-3");
    await expect(page.getByRole("link", { name: returnName })).toHaveAttribute("href", course + "#kurzy-kurzu");
  });
});
