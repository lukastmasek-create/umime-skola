import { expect, test } from "@playwright/test";

const labels = {
  cs: { empty: "Dnes nemáš co opakovat", browse: "Prohlédnout kurzy" },
  en: { empty: "Nothing to review today", browse: "Browse courses" },
};
test.use({ viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
  localStorage.setItem("fontSize", "large");
}));

for (const locale of ["cs", "en"]) {
  test(`an empty ${locale} review points learners to the course catalogue`, async ({ page }) => {
    await page.route(/\/api\/opakovani(?:\?|$)/, route => route.fulfill({
      json: { loggedIn: true, due: 0, questions: [] },
    }));
    await page.goto(`/${locale}/opakovani${locale === "cs" ? "?kurz=fixture-review" : ""}`);
    const main = page.getByRole("main");
    const link = main.getByRole("link", { name: labels[locale].browse, exact: true });
    await expect(main.getByText(labels[locale].empty, { exact: true })).toBeVisible();
    await expect(link).toHaveAttribute("href", `/${locale}/kurzy`);
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/kurzy$`));
  });
}

test("unavailable review doesn't show the empty-review action", async ({ page }) => {
  await page.route(/\/api\/opakovani(?:\?|$)/, route => route.fulfill({
    status: 503, json: { error: "Fixture unavailable" },
  }));
  await page.goto("/en/opakovani");
  const main = page.getByRole("main");
  await expect(main.getByText("Could not load the review.", { exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { name: labels.en.empty })).toHaveCount(0);
  await expect(main.getByRole("link", { name: labels.en.browse, exact: true })).toHaveCount(0);
});

test("signed-out review keeps the sign-in action", async ({ page }) => {
  await page.route(/\/api\/opakovani(?:\?|$)/, route => route.fulfill({
    json: { loggedIn: false },
  }));
  await page.goto("/en/opakovani");
  const main = page.getByRole("main");
  await expect(main.locator('a[href="/en/prihlaseni"]')).toBeVisible();
  await expect(main.getByRole("link", { name: labels.en.browse, exact: true })).toHaveCount(0);
});
