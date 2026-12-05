import { test, expect } from "@playwright/test";

test("Japanese join accepts pasted full-width and mixed room codes", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/ja/hrat-spolecne");
  const pin = page.locator("#live-pin");
  const join = page.locator("form").filter({ has: pin }).locator("button[type=submit]");
  await expect(pin).toHaveAttribute("inputmode", "numeric");
  await expect(join).toBeDisabled();
  await pin.fill("１２3");
  await expect(pin).toHaveValue("123");
  await expect(join).toBeDisabled();
  await pin.fill("１２3-４56７");
  await expect(pin).toHaveValue("123456");
  await expect(join).toBeEnabled();

  await pin.fill("");
  await page.evaluate(() => navigator.clipboard.writeText("１２３ ４５６"));
  await pin.focus();
  await page.keyboard.press("ControlOrMeta+v");
  await expect(pin).toHaveValue("123456");
  await expect(join).toBeEnabled();
  await page.route("**/api/live/**", (route) => route.abort());
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ja\/hrat-spolecne\/123456$/);
});

test("Czech join preserves leading zeroes and hides the nickname form for unknown rooms", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/hrat-spolecne");
  const pin = page.locator("#live-pin");
  const join = page.locator("form").filter({ has: pin }).locator("button[type=submit]");
  await pin.fill("000 017");
  await expect(pin).toHaveValue("000017");
  await expect(join).toBeEnabled();
  await join.click();
  const room = page.locator(".game-shell");
  await expect(room.getByRole("alert")).toHaveText("Hra s tímto kódem neexistuje.");
  await expect(room.locator('input[autocomplete="nickname"]')).toHaveCount(0);
  await room.getByRole("link", { name: "Hrát společně", exact: true }).click();
  await expect(pin).toBeVisible();
});
