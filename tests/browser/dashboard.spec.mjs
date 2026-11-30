import { test, expect } from "@playwright/test";

for (const width of [320, 390, 1024, 1440]) {
  test(`overview cards and settings fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto("/cs/prehled");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    await expect(page.locator(".dash-card")).toHaveCount(8);
    await expect(page.locator(".dash-card").first()).toHaveCSS("border-top-left-radius", "16px");
    await expect(page.locator(".dash-card-art").first()).toHaveCSS("border-top-left-radius", "13px");
    await expect(page.locator(".dash-card-body").first()).toHaveCSS("border-top-left-radius", "0px");
    await expect(page.locator(".dash-guest")).toBeVisible();
    if (width < 1024) await page.locator(".dash-menu-btn").click();
    const settings = page.locator(".dash-customize");
    await expect(settings).toHaveText("Nastavení");
    await expect(settings).toHaveAttribute("href", "/cs/nastaveni");
    await expect(settings).toBeVisible();
    if (width < 1024) {
      await page.keyboard.press("Escape");
      await expect(page.locator(".dash-menu-btn")).toBeFocused();
    } else {
      const nav = await page.locator(".dash-side-nav").boundingBox();
      const button = await settings.boundingBox();
      expect(nav.y + nav.height - button.y - button.height).toBeLessThan(30);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".dash-card").first()).toHaveCSS("animation-name", "none");
    // Stress long localized labels and the user's larger text preference.
    await page.locator(".dash").evaluate(el => {
      document.documentElement.style.fontSize = "125%";
      for (const title of el.querySelectorAll(".dash-card-title")) title.textContent += " — dlouhý název karty";
    });
    const overflow = await page.locator(".dash-card-body, .dash-card-action, .dash-sublinks a").evaluateAll(es => es.filter(el => {
      const card = el.closest(".dash-card").getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return el.scrollWidth > el.clientWidth + 1 || rect.left < card.left || rect.right > card.right;
    }).map(el => el.className));
    expect(overflow).toEqual([]);
    expect(await page.locator(".dash").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}
