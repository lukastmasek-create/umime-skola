import { test, expect } from "@playwright/test";

const suffix = "/kurzy/zakladni?predmet=matematika&trida=5&q=zlomky#vyber-kurzu";

for (const [locale, name, next, nextName, width] of [
  ["cs", "Čeština", "fr", "Français", 390],
  ["fr", "Français", "cs", "Čeština", 1280],
]) {
  test(`Menu marks ${name} at ${width}px and keeps the course filters`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}${suffix}`);

    const menu = page.locator('button[aria-controls="mobile-menu"]');
    const settings = page.locator('#mobile-menu button[aria-controls="menu-group-settings"]');
    const languages = page.locator('#mobile-menu button[aria-controls="menu-languages"]');
    const list = page.locator("#menu-languages");

    await menu.focus();
    await menu.press("Enter");
    await settings.press("Enter");
    await languages.press("Enter");

    const current = list.getByRole("link", { name, exact: true });
    const destination = list.getByRole("link", { name: nextName, exact: true });
    await expect(current).toHaveAttribute("aria-current", "true");
    await expect(list.locator('a[aria-current="true"]')).toHaveCount(1);
    await expect(list.locator("a svg")).toHaveCount(1);
    await expect(current.locator("svg")).toBeVisible();
    await expect(current.locator("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(destination).toHaveAttribute("href", `/${next}${suffix}`);

    await current.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");

    await menu.press("Enter");
    await settings.press("Enter");
    if (await languages.getAttribute("aria-expanded") !== "true") await languages.press("Enter");
    await destination.press("Enter");
    await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === `/${next}${suffix}`);
  });
}
