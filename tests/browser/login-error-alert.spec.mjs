import { expect, test } from "@playwright/test";

test("failed sign-in updates an existing alert and permits a retry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let attempts = 0;
  await page.route(url => url.pathname === "/api/auth/callback/credentials", route => {
    attempts++;
    return route.fulfill({ json: { url: new URL("/cs/prihlaseni?error=CredentialsSignin", route.request().url()).href } });
  });
  await page.goto("/cs/prihlaseni?role=teacher&next=%2Fcs%2Ftymy");
  const form = page.getByRole("main").locator("form").first();
  const alert = form.getByRole("alert");
  await expect(alert).toHaveText("");
  await expect(alert).toHaveAttribute("aria-atomic", "true");
  const original = await alert.elementHandle();
  await form.locator('input[name="email"]').fill("student@example.test");
  const password = form.locator('input[name="password"]');
  await password.fill("FixturePassword123");
  await password.press("Enter");
  await expect(alert).toHaveText(/\S/);
  expect(await original.evaluate(element => element.isConnected && !!element.textContent)).toBe(true);
  await expect(password).toHaveValue("FixturePassword123");
  await expect(page).toHaveURL(/\/cs\/prihlaseni\?role=teacher&next=%2Fcs%2Ftymy$/);
  await password.press("Enter");
  await expect.poll(() => attempts).toBe(2);
  await expect(alert).toHaveText(/\S/);
});


test("interrupted sign-in offers a retry without clearing the form", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let attempts = 0;
  await page.route(url => url.pathname === "/api/auth/callback/credentials", route => {
    attempts++;
    if (attempts === 1) return route.abort("failed");
    return route.fulfill({ json: { url: new URL("/cs/prihlaseni?error=CredentialsSignin", route.request().url()).href } });
  });
  await page.goto("/cs/prihlaseni?role=teacher&next=%2Fcs%2Ftymy");
  const form = page.getByRole("main").locator("form").first();
  const email = form.locator('input[name="email"]');
  const password = form.locator('input[name="password"]');
  const submit = form.locator('button[type="submit"]');
  const alert = form.getByRole("alert");
  await email.fill("teacher@example.test");
  await password.fill("FixturePassword123");
  await password.press("Enter");
  await expect(alert).toContainText("Přihlášení se nepodařilo potvrdit");
  await expect(submit).toBeEnabled();
  await expect(email).toHaveValue("teacher@example.test");
  await expect(password).toHaveValue("FixturePassword123");
  await expect(page).toHaveURL(/\/cs\/prihlaseni\?role=teacher&next=%2Fcs%2Ftymy$/);

  await password.press("Enter");
  await expect.poll(() => attempts).toBe(2);
  await expect(alert).toHaveText(/\S/);
  await expect(alert).not.toContainText("Přihlášení se nepodařilo potvrdit");
});
