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
    await expect(lobby.locator("img")).toHaveCount(0);
    await expect(panel.locator(".wm-art svg.home-game-scene")).toHaveAttribute("aria-hidden", "true");
    await expect(lobby.locator(".home-game-shortcuts svg.home-game-scene")).toHaveCount(4);
    await expect(panel.locator(".wm-key")).toHaveCount(0);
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
  await expect(lobby.locator(".wm-stops").getByRole("button")).toHaveCount(4);
  await expect(lobby.getByRole("button", { name: "Pause animation" })).toHaveCount(0);
  await expect(lobby.getByRole("tabpanel").getByRole("link")).toHaveCount(1);
  await expect(lobby.locator(".home-game-shortcuts .home-destination-clock > span")).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  const challenge = lobby.getByRole("tab", { name: "Challenges" });
  await challenge.click();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect(lobby.getByRole("tabpanel").getByRole("link", { name: "Daily quiz" })).toHaveAttribute("href", "/en/denni-kviz");
});

test("preview controls wrap, preserve pause across tabs and never open a game", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const lobby = page.locator(".home-games");
  const url = page.url();
  const back = lobby.getByRole("button", { name: "Předchozí náhled" });
  await back.press("Enter");
  await expect(back).toBeFocused();
  await expect(lobby.getByRole("button", { name: "Mazlíčci" })).toHaveAttribute("aria-pressed", "true");
  await expect(lobby.locator(".wm-play")).toHaveAttribute("href", "/cs/stale-hry/mazlicci");
  await lobby.getByRole("button", { name: "Další náhled" }).click();
  await expect(lobby.locator(".wm-play")).toHaveAttribute("href", "/cs/stale-hry/farma");
  await lobby.getByRole("button", { name: "Pozastavit animaci" }).click();
  await lobby.getByRole("tab", { name: "Výzvy" }).click();
  const motion = () => lobby.locator(".wm-art").evaluate(el =>
    el.getAnimations({ subtree: true }).map(animation => animation.playState));
  await expect.poll(motion).toContain("paused");
  await expect.poll(motion).not.toContain("running");
  await lobby.getByRole("button", { name: "Přehrát animaci" }).click();
  await expect.poll(motion).toContain("running");
  await expect(page).toHaveURL(url);
});
