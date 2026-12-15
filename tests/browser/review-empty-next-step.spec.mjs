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
    await page.goto(`/${locale}/opakovani`);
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


const makeQuestion = (id, prompt) => ({
  id, prompt, answers: [], options: ["4", "5", "6", "7"], correctIndex: 0,
  explanation: "Ukázkové vysvětlení", courseTitle: "Zlomky a desetinná čísla", courseHref: "zakladni/mat-zlomky-pocitani",
});

test("dnešní opakování a procvičování kurzu mají vlastní rozsah a stav", async ({ page }) => {
  const daily = [makeQuestion("active", "Dnešní ukázková otázka")];
  const course = [
    makeQuestion("early-1", "První ukázková otázka z kurzu"),
    makeQuestion("early-2", "Druhá ukázková otázka z kurzu"),
  ];
  let posted = 0;
  await page.route(/\/api\/opakovani(?:\?|$)/, route => {
    const params = new URL(route.request().url()).searchParams;
    if (route.request().method() === "POST") {
      posted++;
      return route.fulfill({ json: { ok: true, due: 0 } });
    }
    const json = params.has("weak")
      ? { loggedIn: true, due: 1, weak: [{ courseId: "fixture-course", title: "Zlomky a desetinná čísla", href: "zakladni/mat-zlomky-pocitani", count: 2, due: 0, low: 2, best: null }] }
      : { loggedIn: true, due: params.has("course") ? 2 : 1, questions: params.has("course") ? course : daily };
    return route.fulfill({ json });
  });
  const main = page.getByRole("main");
  await page.goto("/cs/opakovani");
  const today = main.getByRole("region", { name: "Dnešní opakování" });
  await expect(today.getByText("K opakování dnes: 1")).toBeVisible();
  const weak = main.getByRole("region", { name: "Slabá místa" });
  await expect(weak.getByText("Otázky k procvičení: 2")).toBeVisible();
  const practice = weak.getByRole("link", { name: "Procvičit", exact: true });
  await expect(practice).toHaveAccessibleDescription("Zlomky a desetinná čísla");
  await practice.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/opakovani\?kurz=fixture-course$/);
  await expect(main.getByRole("heading", { name: "Procvičování jednoho kurzu" })).toBeVisible();
  await expect(main.getByText("Otázky z tohoto kurzu: 2")).toBeVisible();
  await expect(main.getByText(/K opakování dnes:/)).toHaveCount(0);
  await main.getByRole("button", { name: "4", exact: true }).click();
  await main.getByRole("button", { name: "Zkontrolovat", exact: true }).click();
  await main.getByRole("button", { name: "Další", exact: true }).click();
  await expect(main.getByText("Druhá ukázková otázka z kurzu")).toBeVisible();
  const back = main.getByRole("link", { name: "Zpět na dnešní opakování" });
  const box = await back.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await back.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cs\/opakovani$/);
  await expect(today.getByText("Dnešní ukázková otázka")).toBeVisible();
  await expect(today.getByRole("heading", { name: "Otázka 1 / 1" })).toBeVisible();
  await expect(today.getByRole("button", { name: "Zkontrolovat", exact: true })).toBeDisabled();
  await page.goBack();
  await expect(main.getByText("První ukázková otázka z kurzu")).toBeVisible();
  expect(posted).toBe(0);
});

test("focused empty review offers a real return link without calling it today's empty queue", async ({ page }) => {
  await page.route(/\/api\/opakovani(?:\?|$)/, route => route.fulfill({
    json: { loggedIn: true, due: 0, questions: [] },
  }));
  await page.goto("/cs/opakovani?kurz=unused-fixture");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "V tomhle kurzu teď není co procvičit" })).toBeVisible();
  await expect(main.getByText(labels.cs.empty, { exact: true })).toHaveCount(0);
  await expect(main.getByRole("link", { name: "Zpět na dnešní opakování" })).toHaveAttribute("href", "/cs/opakovani");
});
