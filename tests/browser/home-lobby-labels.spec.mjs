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
    const daily = panel.getByRole("link");
    const title = await panel.getByRole("heading").innerText();
    const description = await panel.locator(".wm-description").innerText();
    await expect(daily).toHaveAttribute("href", `/${locale}/denni-kviz`);
    await expect(daily).toHaveAccessibleName(`${locale === "cs" ? "Hrát" : "Play"} ${title}`);
    await expect(daily).toHaveAccessibleDescription(description);
    await expect(panel.locator(".home-destination-clock")).toBeVisible();
    await expect(panel.getByRole("button", { pressed: true })).toHaveAccessibleName(title);

    const refs = await games.locator(".home-destination").evaluateAll(links => links.flatMap(link =>
      ["aria-labelledby", "aria-describedby"].map(attr => {
        const id = link.getAttribute(attr);
        return { id, own: link.contains(id && document.getElementById(id)) };
      }),
    ));
    expect(refs).toHaveLength(8);
    expect(refs.every(({ own }) => own)).toBe(true);
    expect(new Set(refs.map(({ id }) => id)).size).toBe(refs.length);
  });
}
