import { test, expect } from "@playwright/test";

test("notification switch explains a failed save and keeps keyboard focus for retry", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let release, posts = 0;
  const delayed = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/ucet/oznameni", async (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: { loggedIn: true, deadline: false, hasEmail: true } });
    }
    expect(route.request().postDataJSON()).toEqual({ deadline: true });
    if (++posts === 1) {
      await delayed;
      return route.fulfill({ status: 500, json: { error: "x" } });
    }
    return route.fulfill({ json: { deadline: true } });
  });

  await page.goto("/cs/nastaveni");
  await page.getByRole("button", { name: "Oznámení", exact: true }).click();
  const control = page.getByRole("switch", { name: "Připomínky termínů zadání" });
  const result = page.locator('[role="status"]').filter({ hasText: /Ukládám připomínky|Změnu připomínek/ });
  await control.focus();
  try {
    await page.keyboard.press("Space");
    await expect(result).toHaveText("Ukládám připomínky…");
    await expect(control).toBeDisabled();
    await expect(control).not.toBeChecked();
    await expect(control).toBeFocused();
    await page.keyboard.press("Enter");
  } finally {
    release();
  }
  await expect(result).toContainText("Zkus to znovu.");
  await expect(control).toBeFocused();
  await expect(control).not.toBeChecked();
  await expect(control).toBeEnabled();
  expect(posts).toBe(1);
  await page.keyboard.press("Space");
  await expect(control).toBeChecked();
  await expect(result).toHaveCount(0);
  expect(posts).toBe(2);
});
