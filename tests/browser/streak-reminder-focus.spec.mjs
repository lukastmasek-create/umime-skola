import { expect, test } from "@playwright/test";

for (const [locale, width, on, enabledText, close] of [
  ["cs", 390, "Zapnout upozornění", "Upozornění zapnuté", "Zavřít"],
  ["en", 1280, "Turn on reminders", "Reminders on", "Close"],
]) {
  test(`enabling streak reminders keeps focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ reducedMotion: locale === "cs" ? "reduce" : "no-preference" });
    if (locale === "en") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    await page.clock.setFixedTime(new Date(2026, 11, 4, 20, 0));
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      let permission = "default";
      window.reminderPermissionRequests = 0;
      window.Notification = class {
        static get permission() { return permission; }
        static async requestPermission() {
          window.reminderPermissionRequests += 1;
          permission = "granted";
          return permission;
        }
      };
    });
    await page.route("**/api/denni-vyzvy", (route) => route.fulfill({
      json: { loggedIn: true, streak: { current: 3, atRisk: true } },
    }));
    await page.goto(`/${locale}`);
    const nudge = page.locator(".streak-nudge");
    const enable = nudge.getByRole("button", { name: on });
    await enable.focus();
    await page.keyboard.press("Enter");
    const enabled = nudge.getByRole("button", { name: enabledText });
    await expect(enabled).toBeFocused();
    await expect(enabled).toBeDisabled();
    await page.keyboard.press("Space");
    expect(await page.evaluate(() => window.reminderPermissionRequests)).toBe(1);
    expect(await page.evaluate(() => localStorage.getItem("umime:remind"))).toBe("1");
    await page.keyboard.press("Tab");
    await expect(nudge.getByRole("button", { name: close, exact: true })).toBeFocused();
  });
}
