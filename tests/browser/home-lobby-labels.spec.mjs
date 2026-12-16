import { test, expect } from "@playwright/test";

for (const [locale, width] of [["en", 390], ["cs", 1280]]) {
  test(`lobby cards have distinct title and description references in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}`);

    const games = page.locator(".home-games");
    await games.locator("#home-tab-challenge").click();
    const panel = games.getByRole("tabpanel");
    const daily = panel.locator(`a[href="/${locale}/denni-kviz"]`);
    const title = await daily.locator(".play-scene-name").innerText();
    const description = await daily.locator(".play-scene-description").innerText();
    await expect(daily).toHaveAccessibleName(title);
    await expect(daily).toHaveAccessibleDescription(description);
    await expect(daily.locator(".home-destination-clock")).toBeVisible();

    const refs = await games.locator(".play-scene-card").evaluateAll(links => links.flatMap(link =>
      ["aria-labelledby", "aria-describedby"].map(attr => {
        const id = link.getAttribute(attr);
        return { id, own: link.contains(id && document.getElementById(id)) };
      }),
    ));
    expect(refs).toHaveLength(16);
    expect(refs.every(({ own }) => own)).toBe(true);
    expect(new Set(refs.map(({ id }) => id)).size).toBe(refs.length);
  });
}
