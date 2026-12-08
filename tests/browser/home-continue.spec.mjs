import { expect, test } from "@playwright/test";

const fixtures = [
  ["cs", "Pokračuj v učení", "Hrát", "Zlomky se stejným jmenovatelem", "kurz", 3],
  ["ja", "学習をつづける", "テストを受ける", "分数の足し算", "test", 2],
  ["fr", "Continuer à apprendre", "Continuer", "Les fractions équivalentes", "overview", null],
];

for (const [locale, heading, action, title, kind, difficulty] of fixtures) {
  test(`the ${locale} resume link names the saved course`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(saved => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("umime:last-course", JSON.stringify({ ...saved, at: Date.now() }));
    }, { category: "zakladni", course: "zlomky", title, kind, difficulty });
    await page.goto(`/${locale}`);
    const card = page.getByRole("region", { name: heading });
    const details = await card.locator("p").textContent();
    expect(details).toContain(title);
    const link = card.getByRole("link");
    await expect(link).toHaveText(action);
    await expect(link).toHaveAccessibleName(`${action} ${details}`);
    await expect(link).toHaveAttribute("href", `/${locale}/kurzy/zakladni/zlomky${difficulty ? `/${kind}/${difficulty}` : ""}`);
    await link.focus();
    await expect(link).toBeFocused();
  });
}

test("the homepage has no resume link before a course is remembered", async ({ page }) => {
  await page.goto("/cs");
  await expect(page.getByRole("heading", { name: "Pokračuj v učení" })).toHaveCount(0);
});

test("the homepage refreshes the saved course changed by another tab", async ({ page, context }) => {
  const key = "umime:last-course";
  const first = { category: "zakladni", course: "zlomky", title: "Zlomky", kind: "overview", difficulty: null };
  const later = { category: "zakladni", course: "rovnice", title: "Rovnice", kind: "test", difficulty: 4 };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(saved => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:last-course", JSON.stringify({ ...saved, at: Date.now() }));
  }, first);
  await page.goto("/cs");
  const card = page.getByRole("region", { name: "Pokračuj v učení" });
  const link = card.getByRole("link");
  await expect(link).toHaveAttribute("href", "/cs/kurzy/zakladni/zlomky");
  const other = await context.newPage();
  try {
    await other.goto("/cs/o-nas");
    await other.evaluate(({ key, later }) => {
      localStorage.setItem(key, JSON.stringify({ ...later, at: Date.now() }));
    }, { key, later });
    await expect(link).toHaveAttribute("href", "/cs/kurzy/zakladni/rovnice/test/4");
    await expect(link).toHaveText("Napsat test");
    await expect(link).toHaveAccessibleName(/Napsat test Rovnice/);
    await page.bringToFront();
    await link.focus();
    await expect(link).toBeFocused();
    await other.evaluate(key => localStorage.setItem(key, "{bad json"), key);
    await expect(card).toHaveCount(0);
    await other.evaluate(({ key, later }) => {
      localStorage.setItem(key, JSON.stringify({ ...later, at: Date.now() }));
    }, { key, later });
    await expect(link).toHaveAttribute("href", "/cs/kurzy/zakladni/rovnice/test/4");
    await other.evaluate(() => localStorage.clear());
    await expect(card).toHaveCount(0);
  } finally {
    await other.close();
  }
});

test("the restored homepage does not show a removed course", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("umime:last-course", JSON.stringify({
    category: "zakladni", course: "zlomky", title: "Zlomky", kind: "overview", difficulty: null, at: Date.now(),
  })));
  await page.goto("/cs");
  const card = page.getByRole("region", { name: "Pokračuj v učení" });
  await expect(card).toBeVisible();
  await page.evaluate(() => {
    localStorage.removeItem("umime:last-course");
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(card).toHaveCount(0);
});
