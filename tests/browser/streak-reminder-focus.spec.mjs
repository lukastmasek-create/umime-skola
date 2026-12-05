import { expect, test } from "@playwright/test";

for (const [locale, width, motion, on, enabledText, close] of [
  ["cs", 390, "reduced", "Zapnout upozornění", "Upozornění zapnuté", "Zavřít"],
  ["en", 1280, "off", "Turn on reminders", "Reminders on", "Close"],
  ["en", 1280, "full", "Turn on reminders", "Reminders on", "Close"],
  ["de", 320, "reduced", "Erinnerungen einschalten", "Erinnerungen an", "Schließen"],
]) {
  test(`enabling streak reminders keeps focus at ${width}px with ${motion} motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ reducedMotion: motion === "reduced" ? "reduce" : "no-preference" });
    if (motion === "off") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    if (locale === "de") await page.addInitScript(() => {
      localStorage.setItem("fontSize", "large");
      localStorage.setItem("theme", "light");
    });
    await page.clock.setFixedTime(new Date(2026, 11, 4, 20, 0));
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      window.streakTransitions = [];
      document.addEventListener("transitionrun", (event) => {
        if (event.propertyName === "grid-template-rows" && event.target.matches(".streak-nudge")) {
          window.streakTransitions.push(event.target.hasAttribute("data-dismissed") ? "exit" : "entry");
        }
      });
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
    const card = nudge.locator(".streak-nudge-content");
    const title = card.locator(".streak-nudge-title");
    const enable = nudge.getByRole("button", { name: on });
    const dismiss = nudge.getByRole("button", { name: close, exact: true });
    const continueLink = nudge.getByRole("link");
    const scene = page.locator(".hp-home-scene").first();
    await expect(continueLink).toHaveAttribute("href", `/${locale}/kurzy/zakladni`);
    await expect(nudge).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(nudge.locator(".streak-nudge-surface")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(card).toHaveCSS("background-image", /^linear-gradient/);
    await expect(title).toHaveCSS("color", "rgb(255, 242, 212)");
    await expect(scene).toHaveCSS("background-image", /url\(/);
    expect(await scene.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      const nudge = el.closest("main")?.querySelector(".streak-nudge");
      if (!nudge) return false;
      const reminder = nudge.getBoundingClientRect();
      return bounds.top <= reminder.top && bounds.bottom >= reminder.bottom;
    })).toBe(true);
    if (motion === "full") {
      await expect.poll(() => page.evaluate(() => window.streakTransitions)).toContain("entry");
    } else {
      await expect(nudge).toHaveCSS("transition-property", "none");
      await expect(card).toHaveCSS("transition-property", "none");
    }
    await title.hover();
    await expect(card).toHaveCSS("border-top-color", "rgb(126, 154, 184)");
    if (motion === "full") {
      await continueLink.hover();
      await expect(continueLink).toHaveCSS("translate", "0px -2px");
    }
    await page.mouse.move(0, 0);
    await expect(card).toHaveCSS("border-top-color", "rgb(80, 104, 134)");
    for (const control of [continueLink, enable, dismiss]) {
      const box = await control.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await enable.focus();
    await page.keyboard.press("Enter");
    const enabled = nudge.getByRole("button", { name: enabledText });
    await expect(enabled).toBeFocused();
    await expect(enabled).toBeDisabled();
    await page.keyboard.press("Space");
    expect(await page.evaluate(() => window.reminderPermissionRequests)).toBe(1);
    expect(await page.evaluate(() => localStorage.getItem("umime:remind"))).toBe("1");
    await page.keyboard.press("Tab");
    await expect(dismiss).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(nudge).toBeHidden();
    expect(await page.evaluate(() => window.streakTransitions)).toEqual(motion === "full" ? ["entry", "exit"] : []);
  });
}

test("the streak reminder follows the page backdrop during navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date(2026, 11, 4, 20, 0));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/denni-vyzvy", (route) => route.fulfill({
    json: { loggedIn: true, streak: { current: 3, atRisk: true } },
  }));

  const nudge = page.locator(".streak-nudge");
  async function expectBackdrop(selector) {
    const backdrop = page.locator(selector);
    await expect(nudge).toBeVisible();
    await expect(backdrop).toBeAttached();
    const art = await backdrop.boundingBox();
    const reminder = await nudge.boundingBox();
    expect(art.y).toBeLessThanOrEqual(reminder.y);
    expect(art.y + art.height).toBeGreaterThanOrEqual(reminder.y + reminder.height);
  }

  await page.goto("/cs/denni-kviz");
  await expect(page.locator(".game-page-scenery .streak-nudge")).toBeVisible();
  await expectBackdrop(".game-page-backdrop");
  await nudge.getByRole("link").click();
  await expect(page.locator(".sb-page .streak-nudge")).toBeVisible();
  await expectBackdrop(".sb-page .pbd");
  await page.locator('footer a[href="/cs/kontakt"]').click();
  await expect(page.locator("main > .streak-nudge")).toBeVisible();
  await expectBackdrop(".pbd--meadow-dawn");

  await page.goto("/cs/kurzy/zakladni?predmet=matematika");
  await expect(page.locator(".sb-page .streak-nudge")).toBeVisible();
  await expectBackdrop(".sb-bg");
});
