import { test, expect } from "@playwright/test";

const destinations = {
  Hry: ["/stale-hry/farma", "/stale-hry/mesto", "/stale-hry/ekonomika", "/stale-hry/mazlicci"],
  Výzvy: ["/denni-kviz", "/unikovky", "/opakovani", "/zebricky"],
  Spolu: ["/hrat-spolecne", "/zebricky", "/obchod", "/unikovky"],
};

for (const width of [390, 1280]) {
  test(`fantasy lobby loads every scene and keeps its controls usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/cs#hrat");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    await page.locator("#hrat").scrollIntoViewIfNeeded();
    // The homepage mounts this section only when its placeholder approaches the viewport.
    for (let i = 0; i < 10 && !await page.locator(".fantasy-entry").count(); i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(200);
    }
    const lobby = page.locator(".fantasy-lobby");
    await expect(lobby).toBeVisible();
    const seen = new Set();
    for (const [tab, paths] of Object.entries(destinations)) {
      await page.getByRole("tab", { name: tab, exact: true }).click();
      await expect(page.getByRole("tab", { name: tab, exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(page.locator(".fantasy-panel a").first()).toHaveAttribute("href", `/cs${paths[0]}`);
      expect(await page.locator(".fantasy-panel a").evaluateAll(es => es.map(e => e.getAttribute("href"))))
        .toEqual(paths.map(path => `/cs${path}`));
      await expect(lobby.locator("a.fantasy-entry")).toHaveCount(8);
      // This catches static assets accidentally redirected by the locale proxy.
      const images = await lobby.locator("img").evaluateAll(es => Promise.all(es.map(async img => {
        img.loading = "eager";
        await img.decode();
        return { src: img.getAttribute("src"), width: img.naturalWidth };
      })));
      for (const image of images) {
        expect(image.width).toBe(384);
        expect(image.src).toMatch(/^\/home\/lobby\/[a-z]+-scene-v1\.webp$/);
        seen.add(image.src);
      }
      // Detect global card CSS changing the pixel geometry, and the old absolute-layout overlaps.
      const invalid = await lobby.locator(".fantasy-entry").evaluateAll(es => es.filter(el => {
        const title = el.querySelector(".fantasy-entry-title");
        const description = el.querySelector(".fantasy-entry-description").getBoundingClientRect();
        const action = el.querySelector(".fantasy-action").getBoundingClientRect();
        const clock = el.querySelector(".fantasy-clock")?.getBoundingClientRect();
        return getComputedStyle(title).borderRadius !== "0px" || description.top < title.getBoundingClientRect().bottom - 1 ||
          action.top < description.bottom - 1 || action.height < 44 ||
          (clock && (clock.top < description.bottom - 1 || clock.bottom > action.top + 1));
      }).map(el => el.dataset.game));
      expect(invalid).toEqual([]);
    }
    expect(seen.size).toBe(10);
    await page.getByRole("tab", { name: "Hry", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Výzvy", exact: true })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(page.locator(".fantasy-panel a").first()).toHaveAttribute("href", "/cs/stale-hry/farma");
    await page.locator('[data-game="farm"] .fantasy-action').click();
    await expect(page).toHaveURL(/\/cs\/stale-hry\/farma$/);
  });
}
