import { expect, test } from "@playwright/test";

test("lobby artwork is idle until a card receives focus", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:last-course", JSON.stringify({
      category: "zakladni", course: "zlomky", title: "Zlomky", kind: "overview", difficulty: null, at: Date.now(),
    }));
  });
  await page.goto("/cs");
  const lobby = page.locator("#hrat");
  const tabs = lobby.getByRole("tab");
  const firstCard = lobby.getByRole("tabpanel").getByRole("link").first();
  const art = firstCard.locator(".home-destination-art");
  const artSheen = () => art.evaluate(el => getComputedStyle(el, "::before").animationName);
  const shortcutClock = lobby.locator(".home-game-shortcuts .home-destination-clock > span");
  await expect(tabs).toHaveCount(3);
  await expect(shortcutClock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(art.locator("img")).toHaveCSS("animation-name", "none");
  await expect.poll(artSheen).toBe("none");
  await expect.poll(() => lobby.locator(".home-continue .home-dashboard-entry-link").evaluate(
    el => getComputedStyle(el, "::after").animationName,
  )).toBe("none");

  await tabs.first().press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await firstCard.focus();
  await expect(firstCard).toBeFocused();
  await expect.poll(artSheen).toBe("home-art-sheen");
  await expect(art.locator(".motion-card-corners")).toHaveCSS("opacity", "1");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(artSheen).toBe("none");
  await expect(art.locator(".motion-card-corners")).toHaveCSS("opacity", "1");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(shortcutClock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await tabs.first().press("ArrowRight");
  await firstCard.focus();
  await expect.poll(artSheen).toBe("none");
  await expect(art.locator(".motion-card-corners")).toHaveCSS("opacity", "1");
});
