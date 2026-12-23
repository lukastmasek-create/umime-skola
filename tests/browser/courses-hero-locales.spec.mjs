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

const labels = [
  ["cs", "Oficiální informace Cermatu"], ["en", "Official Cermat information"],
  ["de", "Offizielle Informationen von Cermat"], ["ru", "Официальная информация Cermat"],
  ["uk", "Офіційна інформація Cermat"], ["ja", "Cermatの公式情報"],
  ["es", "Información oficial de Cermat"], ["fr", "Informations officielles de Cermat"],
];
const source = "https://prijimacky.cermat.gov.cz/menu/jednotna-prijimaci-zkouska.html";

for (const [locale, label] of labels) {
  test(`Entrance-exam scope is localized and readable in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}/kurzy/prijimacky`);
    const scope = page.locator("[data-entrance-exam-scope]");
    await expect(scope).toHaveCount(1);
    await expect(scope).toBeVisible();
    await expect(scope).toContainText("JPZ");
    const link = scope.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", source);
    expect(await scope.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
    await link.focus();
    await expect(link).toBeFocused();
  });
}

test("Entrance-exam scope survives subject filters without affecting other categories", async ({ page }) => {
  for (const subject of ["cestina", "matematika", "anglictina"]) {
    await page.goto(`/cs/kurzy/prijimacky?predmet=${subject}`);
    await expect(page.locator("[data-entrance-exam-scope]")).toContainText("doplňkovému procvičování");
  }
  await page.goto("/cs/kurzy/zakladni");
  await expect(page.locator("[data-entrance-exam-scope]")).toHaveCount(0);
});
