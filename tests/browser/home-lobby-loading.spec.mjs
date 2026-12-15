import { expect, test } from "@playwright/test";

test("the initial document contains the lobby and its links before hydration", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  try {
    await page.goto("/cs");
    const lobby = page.locator(".home-games");
    const panel = lobby.getByRole("tabpanel");
    await expect(lobby.getByRole("heading", { name: "Co dnes zahrajeme?" })).toBeVisible();
    await expect(lobby.getByRole("tab", { selected: true })).toHaveText("Hry");
    await expect(panel.locator(".wm-stops").getByRole("link")).toHaveCount(4);
    await expect(panel.locator(".wm-stops").getByRole("link", { name: "Farma" })).toHaveAttribute("href", "/cs/stale-hry/farma");
    await expect(lobby.locator(".home-game-shortcuts a")).toHaveCount(4);
    await expect(panel.locator("img").first()).toHaveAttribute("loading", "lazy");
  } finally {
    await page.close();
  }
});

test("lobby tabs switch the server-rendered default panel after hydration", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/en");
  const lobby = page.locator(".home-games");
  await expect(lobby.getByRole("tabpanel").getByRole("button")).toHaveCount(4);
  await expect(lobby.getByRole("tabpanel").getByRole("link")).toHaveCount(1);
  await expect(lobby.locator(".home-game-shortcuts .home-destination-clock > span")).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  const challenge = lobby.getByRole("tab", { name: "Challenges" });
  await challenge.click();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect(lobby.getByRole("tabpanel").getByRole("link", { name: "Daily quiz" })).toHaveAttribute("href", "/en/denni-kviz");
});
