import { test, expect } from "@playwright/test";

const locales = [
  ["fr", "Qui crée un compte", "Qui se connecte", ["Élève", "Enseignant", "Parent"], "conditions d’utilisation", "politique de confidentialité", /moins de 15 ans/, "Afficher le mot de passe", "Masquer le mot de passe", "Saisis une adresse e-mail valide"],
  ["es", "Quién se registra", "Quién inicia sesión", ["Estudiante", "Profesor", "Padre o madre"], "condiciones de uso", "política de privacidad", /menos de 15 años/, "Mostrar contraseña", "Ocultar contraseña", "Introduce un correo electrónico válido"],
  ["ja", "登録する方", "ログインする方", ["生徒", "先生", "保護者"], "利用規約", "プライバシーポリシー", /15歳未満の場合/, "パスワードを表示", "パスワードを非表示", "有効なメールアドレスを入力してください"],
  ["uk", "Хто реєструється", "Хто входить", ["Учень", "Учитель", "Батьки"], "умовами користування", "політику конфіденційності", /немає 15 років/, "Показати пароль", "Приховати пароль", "Введи дійсну адресу електронної пошти"],
];

for (const [locale, registerLabel, loginLabel, roles, terms, privacy, under15, showPassword, hidePassword, invalidEmail] of locales) {
  test(`teacher account entry stays in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.route("https://challenges.cloudflare.com/**", route => route.abort());

    if (locale === "fr") {
      await page.goto("/fr/ucitele");
      const entry = page.getByRole("main").locator('a[href^="/fr/registrace?role=teacher"]').first();
      await entry.focus();
      await page.keyboard.press("Enter");
    } else {
      await page.goto(`/${locale}/registrace?role=teacher&next=${encodeURIComponent(`/${locale}/tymy`)}`);
    }
    const registerRole = page.getByRole("radiogroup", { name: registerLabel, exact: true });
    await expect(registerRole.getByRole("radio", { name: roles[1], exact: true })).toBeChecked();
    expect(new URL(page.url()).searchParams.get("next")).toBe(`/${locale}/tymy`);
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: terms, exact: true })).toHaveAttribute("href", `/${locale}/podminky`);
    await expect(main.getByRole("link", { name: privacy, exact: true })).toHaveAttribute("href", `/${locale}/ochrana-soukromi`);
    await expect(main.getByText(under15)).toHaveCount(0);
    const student = registerRole.getByRole("radio", { name: roles[0], exact: true });
    await student.focus();
    await page.keyboard.press("Space");
    await expect(student).toBeChecked();
    await expect(main.getByText(under15)).toBeVisible();

    await page.goto(`/${locale}/prihlaseni`);
    const loginRole = page.getByRole("radiogroup", { name: loginLabel, exact: true });
    await expect(loginRole.getByRole("radio")).toHaveText(roles);
    const show = page.getByRole("button", { name: showPassword, exact: true });
    await show.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: hidePassword, exact: true })).toBeFocused();
    const email = page.locator("#login-email");
    await email.fill("not-an-email");
    await page.keyboard.press("Tab");
    await expect(page.getByText(invalidEmail, { exact: true })).toBeVisible();
  });
}
