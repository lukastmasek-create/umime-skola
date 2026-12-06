import { test, expect } from "@playwright/test";

async function expectReadable(button) {
  const ratio = await button.evaluate((element) => {
    const styles = getComputedStyle(element);
    const luminance = (color) => {
      const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((channel) => {
        const value = Number(channel) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const text = luminance(styles.color);
    const background = luminance(styles.backgroundColor);
    return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
}

test("quick titles stay readable and can be expanded from the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", (route) => route.fulfill({
    json: {
      loggedIn: true, name: "Test Student", avatar: "robot", title: "rookie",
      points: 200, school: null, unlocks: ["title:scholar"], level: 12, xp: 500,
      percent: 30, neededForNext: 70, intoLevel: 30,
    },
  }));
  await page.route("**/api/profil", (route) => route.fulfill({ json: { ok: true } }));
  await page.goto("/cs/kurzy");
  await page.locator('button[aria-controls="header-account-panel"]').click();
  const dialog = page.locator("#header-account-panel");
  const rookie = dialog.getByRole("button", { name: "Nováček", exact: true });
  const explorer = dialog.getByRole("button", { name: "Průzkumník", exact: true });
  await expect(rookie).toHaveAttribute("aria-pressed", "true");
  await expect(explorer).toHaveAttribute("aria-pressed", "false");
  await expectReadable(rookie);
  await rookie.hover();
  await expectReadable(rookie);
  await page.mouse.move(0, 0);
  await explorer.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(rookie).toBeFocused();
  await expect(rookie).toHaveCSS("outline-style", "solid");
  await expectReadable(rookie);
  await page.keyboard.press("Tab");
  await expect(explorer).toBeFocused();
  const request = page.waitForRequest((req) => req.url().endsWith("/api/profil") && req.method() === "POST");
  await page.keyboard.press("Enter");
  expect((await request).postDataJSON()).toEqual({ title: "explorer" });
  await expect(explorer).toHaveAttribute("aria-pressed", "true");
  await expect(rookie).toHaveAttribute("aria-pressed", "false");
  await expectReadable(explorer);

  const scholar = dialog.getByRole("button", { name: "Učenec", exact: true });
  const more = dialog.getByRole("button", { name: "Zobrazit všechny: Tituly", exact: true });
  await expect(scholar).toHaveCount(0);
  await more.press("Enter");
  await expect(scholar).toBeVisible();
  const less = dialog.getByRole("button", { name: "Zobrazit méně: Tituly", exact: true });
  await expect(less).toBeFocused();
  await less.press("Enter");
  await expect(scholar).toHaveCount(0);
});
