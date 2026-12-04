import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", points: 20,
  school: null, level: 1, xp: 20, percent: 10, neededForNext: 200, intoLevel: 20,
};

for (const preference of ["site", "system"]) {
  test(`an open avatar form follows changes to ${preference} motion settings`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route(/\/api\/profil(?:\?|$)/, (route) => route.fulfill({ json: account }));
    await page.route("**/api/predmety", (route) => route.fulfill({ json: { loggedIn: true, subjects: {} } }));
    await page.goto("/en/profil");
    const action = page.locator('.profile-avatar-stage[role="button"]');
    await expect(action).toBeVisible({ timeout: 12_000 });
    await expect(action).toHaveAccessibleDescription("Transform");
    await expect(page.getByRole("button", { name: /^(Transform|Change back)$/i })).toHaveCount(0);
    await expect(page.getByText("Drag to turn the character, click to transform it.")).toHaveCount(0);
    const canvas = action.locator("canvas");
    await action.press("Enter");
    await expect(action).toHaveAttribute("aria-pressed", "true");
    await action.press("Space");
    await expect(action).toHaveAccessibleDescription("Change back");
    await expect(action).toBeFocused();
    const frame = () => canvas.screenshot({ scale: "css", timeout: 5_000 });
    const moving = await frame();
    await expect.poll(async () => !(await frame()).equals(moving)).toBe(true);

    const changeMotion = (off) => preference === "system"
      ? page.emulateMedia({ reducedMotion: off ? "reduce" : "no-preference" })
      : page.evaluate((off) => { document.documentElement.dataset.motion = off ? "off" : "on"; }, off);
    await changeMotion(true);
    await page.waitForTimeout(500);
    const still = await frame();
    await page.waitForTimeout(300);
    expect((await frame()).equals(still)).toBe(true);
    await expect(action).toBeFocused();
    await expect(action).toHaveAttribute("aria-pressed", "true");

    await changeMotion(false);
    await expect.poll(async () => !(await frame()).equals(still)).toBe(true);
    await action.press("Enter");
    await expect(action).toHaveAttribute("aria-pressed", "false");
  });
}
