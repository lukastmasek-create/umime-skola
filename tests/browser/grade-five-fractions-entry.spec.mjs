import { expect, test } from "@playwright/test";

const hub = "/cs/kurzy/zakladni/matematika/5-trida";
const fractions = "/cs/kurzy/zakladni/mat-zlomky-pocitani";
const scope = "?predmet=matematika&trida=5";

test.use({ viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });

test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
}));

test("the Czech course catalog leads to the worked fractions example", async ({ page }) => {
  await page.goto("/cs/kurzy");
  const entry = page.getByRole("link", { name: "Matematika pro 5. třídu", exact: true });
  await expect(entry).toHaveAttribute("href", hub);
  await entry.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`${hub}$`));

  const lesson = page.getByRole("region", { name: "Zlomky se stejným jmenovatelem" });
  await expect(lesson.getByText("1/5 + 2/5 = 3/5")).toBeVisible();
  const next = lesson.getByRole("link", { name: "Procvičit zlomky – 1. úroveň" });
  await expect(next).toHaveAttribute("href", `${fractions}/test/1${scope}`);
  await expect(lesson.getByRole("link", { name: "Všechny úrovně kurzu" }))
    .toHaveAttribute("href", `${fractions}${scope}`);

  await lesson.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(lesson.getByText("5/8. Sečti 3 + 2 a jmenovatel 8 nech stejný.")).toBeVisible();
  const box = await next.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the English catalog does not advertise an untranslated lesson", async ({ page }) => {
  await page.goto("/en/kurzy");
  await expect(page.locator(`a[href="${hub}"]`)).toHaveCount(0);
});
