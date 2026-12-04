import { expect, test } from "@playwright/test";

const attemptsFor = [
  ["cs", "Registraci se nepodařilo potvrdit. Zkontroluj připojení a zkus to znovu."],
  ["fr", "Impossible de confirmer ton inscription. Vérifie ta connexion et réessaie."],
];

for (const [locale, message] of attemptsFor) {
  test(`registration in ${locale} recovers from an interrupted request`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    // The test replaces the registration endpoint, so it never creates an account.
    await page.route("https://challenges.cloudflare.com/**", route => route.abort());
    let submits = 0;
    await page.route("**/api/registrace", route => {
      submits++;
      return submits === 1 ? route.abort("connectionreset") : route.fulfill({
        status: 422, json: { error: "Fixture registration error" },
      });
    });
    await page.goto(`/${locale}/registrace?role=teacher&next=%2F${locale}%2Ftymy`);
    const form = page.getByRole("main").locator("form").first();
    const name = form.locator('input[name="name"]');
    const email = form.locator('input[name="email"]');
    const password = form.locator('input[name="password"]');
    const submit = form.locator('button[type="submit"]');
    const alert = form.getByRole("alert");
    await expect(alert).toHaveText("");
    const original = await alert.elementHandle();
    await name.fill("Test Learner");
    await email.fill("learner@example.test");
    await password.fill("FixturePassword123");
    await password.press("Enter");
    await expect.poll(() => submits).toBe(1);
    await expect(submit).toBeEnabled({ timeout: 5000 });
    await expect(alert).toHaveAttribute("aria-atomic", "true");
    await expect(alert).toHaveText(message);
    await expect(name).toHaveValue("Test Learner");
    await expect(email).toHaveValue("learner@example.test");
    await expect(password).toHaveValue("FixturePassword123");
    await expect(page.getByRole("radio", { name: locale === "cs" ? "Učitel" : "Enseignant", exact: true })).toBeChecked();
    await expect.poll(() => submits).toBe(1);
    await password.press("Enter");
    await expect.poll(() => submits).toBe(2);
    await expect(alert).toHaveText("Fixture registration error");
    expect(await original.evaluate(element => element.isConnected)).toBe(true);
    await expect(submit).toBeEnabled();
  });
}
