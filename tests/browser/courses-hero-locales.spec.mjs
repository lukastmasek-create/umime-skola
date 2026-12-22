import { expect, test } from "@playwright/test";

const locales = [
  ["uk", "Твій шлях у школі", "Моя мета:"],
  ["ja", "きみの学びの道", "めざすのは："],
  ["es", "Tu recorrido escolar", "Mi meta:"],
  ["fr", "Ton parcours scolaire", "Mon objectif :"],
];

for (const [locale, eyebrow, target] of locales) {
  test(`Courses introduction stays in ${locale} on phones`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}/kurzy`);

    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const hero = page.locator(".kc-head");
    await expect(hero.locator(".kc-eyebrow > span")).toHaveText(eyebrow);
    await expect(hero.locator(".kc-target > span").first()).toHaveText(target);
    const choices = page.locator(".kc-stairs");
    await expect(choices).toHaveRole("list");
    await expect(choices.getByRole("listitem")).toHaveCount(4);
    await expect(choices.getByRole("link")).toHaveCount(4);

    const course = page.locator(`a.kc-card[href="/${locale}/kurzy/zakladni"]`);
    const courseName = await course.getByRole("heading").innerText();
    await expect(hero.locator(".kc-rot [data-active]")).toHaveText(courseName);
    await expect(page.locator(`a.kc-card[href="/${locale}/kurzy/stredni"]`)).toBeVisible();
  });
}
