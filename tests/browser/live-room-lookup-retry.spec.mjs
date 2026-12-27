import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("retry recovers the exact shared room, without joining until the pupil submits", async ({ page }) => {
  const methods = [];
  let release;
  const hold = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/live/rooms/000018/join", async (route) => {
    const request = route.request();
    methods.push(request.method());
    if (request.method() === "POST") {
      expect(request.postDataJSON()).toEqual({ name: "Kuba" });
      return route.fulfill({ status: 403, json: { error: "room-locked" } });
    }
    if (methods.length === 1) return route.fulfill({ status: 503, json: { error: "unavailable" } });
    await hold;
    return route.fulfill({ json: {} });
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cs/hrat-spolecne/000018");
  const recovery = page.getByRole("region", { name: "Hru se teď nepodařilo načíst." });
  const retry = recovery.getByRole("button", { name: "Zkusit znovu" });
  await expect(recovery.getByRole("heading")).toBeFocused();
  await expect(recovery.getByText("000018")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Přezdívka" })).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(retry).toHaveAttribute("aria-disabled", "true");
  await expect(recovery.getByRole("status")).toHaveText("Ověřujeme kód hry…");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => methods.length).toBe(2);
  expect(methods).toEqual(["GET", "GET"]);
  release();
  await expect(page.getByRole("heading", { name: "Připojit se ke hře" })).toBeFocused();
  await expect(page).toHaveURL(/\/cs\/hrat-spolecne\/000018$/);
  const nickname = page.getByRole("textbox", { name: "Přezdívka" });
  await nickname.fill("Kuba");
  await page.getByRole("button", { name: "Připojit se", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Pořadatel uzamkl připojování.");
  expect(methods).toEqual(["GET", "GET", "POST"]);
});

test("an offline read can be retried, but a missing room still enters code repair", async ({ page }) => {
  let gets = 0;
  await page.route("**/api/live/rooms/000017/join", (route) => {
    expect(route.request().method()).toBe("GET");
    return ++gets === 1 ? route.abort("internetdisconnected") : route.fulfill({ status: 404, json: { error: "room-not-found" } });
  });
  await page.goto("/cs/hrat-spolecne/000017");
  await page.getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(page.getByRole("heading", { name: "Hra s tímto kódem neexistuje." })).toBeFocused();
  await expect(page.getByRole("textbox", { name: "Kód hry" })).toHaveValue("000017");
  await expect(page.getByRole("button", { name: "Zkusit znovu" })).toHaveCount(0);
  expect(gets).toBe(2);
});
