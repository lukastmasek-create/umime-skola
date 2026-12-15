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
  await page.route("**/api/live/rooms/000017/join", (route) =>
    route.fulfill({ status: 404, json: { error: "room-not-found" } }));
  await page.goto("/cs/hrat-spolecne");
  const pin = page.locator("#live-pin");
  const join = page.locator("form").filter({ has: pin }).locator("button[type=submit]");
  await pin.fill("000 017");
  await expect(pin).toHaveValue("000017");
  await expect(join).toBeEnabled();
  await join.click();
  const room = page.locator(".game-shell");
  await expect(room.getByRole("heading", { name: "Hra s tímto kódem neexistuje." })).toBeFocused();
  await expect(room.locator('input[autocomplete="nickname"]')).toHaveCount(0);
  await room.getByRole("link", { name: "Hrát společně", exact: true }).click();
  await expect(pin).toBeVisible();
});

test("a missing room lets a Czech pupil fix its code in place with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  const posted = [];
  await page.route("**/api/live/rooms/*/join", (route) => {
    if (route.request().method() === "POST") {
      posted.push(route.request().url());
      return route.fulfill({ status: 403, json: { error: "room-locked" } });
    }
    return route.request().url().includes("/000017/")
      ? route.fulfill({ status: 404, json: { error: "room-not-found" } })
      : route.fulfill({ json: {} });
  });
  await page.goto("/cs/hrat-spolecne/000017");
  const heading = page.getByRole("heading", { name: "Hra s tímto kódem neexistuje." });
  const code = page.getByRole("textbox", { name: "Kód hry" });
  const find = page.getByRole("button", { name: "Najít hru" });
  await expect(heading).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(code).toBeFocused();
  await expect(code).toHaveValue("000017");
  await expect(find).toBeDisabled();
  await expect(code).toHaveAttribute("aria-invalid", "true");
  await code.fill("000 01");
  await expect(find).toBeDisabled();
  await code.fill("000 018");
  await expect(code).toHaveValue("000018");
  await expect(code).not.toHaveAttribute("aria-invalid", "true");
  await code.press("Enter");
  await expect(page).toHaveURL(/\/cs\/hrat-spolecne\/000018$/);
  const nickname = page.getByRole("textbox", { name: "Přezdívka" });
  await expect(nickname).toBeVisible();
  expect(posted).toEqual([]);
  await nickname.fill("Kuba");
  await page.getByRole("button", { name: "Připojit se", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Pořadatel uzamkl připojování." })).toBeVisible();
  expect(posted).toHaveLength(1);
});

test("canceling a PIN edit keeps the guest nickname and restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ forcedColors: "active" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/live/rooms/000018/join", (route) => route.fulfill({ json: {} }));
  await page.goto("/en/hrat-spolecne/000018");
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "off";
    document.documentElement.style.fontSize = "200%";
  });
  const nickname = page.getByRole("textbox", { name: "Nickname" });
  const change = page.getByRole("button", { name: "Change game code" });
  await nickname.fill("Robin");
  await change.focus();
  await page.keyboard.press("Enter");
  const code = page.getByRole("textbox", { name: "Game code" });
  await expect(code).toBeFocused();
  expect(await code.evaluate((input) => [input.selectionStart, input.selectionEnd])).toEqual([0, 6]);
  await code.fill("000012");
  await page.getByRole("button", { name: "Cancel change" }).click();
  await expect(change).toBeFocused();
  await expect(nickname).toHaveValue("Robin");
  await expect(page).toHaveURL(/\/en\/hrat-spolecne\/000018$/);
  expect(await page.locator(".live-join").evaluate((panel) => panel.scrollWidth)).toBeLessThanOrEqual(
    await page.locator(".live-join").evaluate((panel) => panel.clientWidth + 1));
});
