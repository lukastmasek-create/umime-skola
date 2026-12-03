import { expect, test } from "@playwright/test";

const fixtures = [
  ["cs", "Pokračuj v učení", "Pokračovat", "Zlomky se stejným jmenovatelem", "kurz", 3],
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
