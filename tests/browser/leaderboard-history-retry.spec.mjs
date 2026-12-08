import { expect, test } from "@playwright/test";

test("league history retry keeps focus until results arrive", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/liga?arena=1", route => route.fulfill({
    json: { loggedIn: true, tier: 0, movement: 0, rank: 1, size: 1, promote: 0, demote: 0, endsAt: "2030-01-08", rows: [] },
  }));
  let tries = 0;
  let release;
  const response = new Promise(resolve => { release = resolve; });
  await page.route("**/api/liga?history=1", async route => {
    tries++;
    if (tries === 1) return route.fulfill({ status: 503, body: "unavailable" });
    await response;
    return route.fulfill({ json: { history: [] } });
  });

  await page.goto("/cs/zebricky?tab=liga");
  await page.getByRole("button", { name: "Historie mých lig", exact: true }).press("Enter");
  const retry = page.getByRole("button", { name: "Zkusit znovu", exact: true });
  await retry.press("Enter");
  await expect(retry).toHaveAttribute("aria-disabled", "true");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Enter");
  release();
  const results = page.getByRole("region", { name: "Historie mých lig", exact: true });
  await expect(results).toHaveText("Zatím nemáš žádné ukončené ligové týdny.");
  await expect(results).toBeFocused();
  expect(tries).toBe(2);
});
