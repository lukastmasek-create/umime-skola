import { test, expect } from "@playwright/test";

const spaceArtworkPath = "/home/overview/space-background-v1.webp";

for (const width of [320, 390, 1024, 1440]) {
  test(`overview cards and settings fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto("/cs/prehled");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    const backdrop = await page.locator(".dash").evaluate(el => {
      const style = getComputedStyle(el, "::before");
      return { image: style.backgroundImage, size: style.backgroundSize, horizontal: style.backgroundPositionX };
    });
    expect(backdrop).toEqual({ image: expect.stringContaining(spaceArtworkPath), size: "cover", horizontal: width < 900 ? "84%" : "50%" });
    await expect(page.locator(".dash-card")).toHaveCount(8);
    await expect(page.locator(".dash-card").first()).toHaveCSS("border-top-left-radius", "16px");
    await expect(page.locator(".dash-card-art").first()).toHaveCSS("border-top-left-radius", "13px");
    await expect(page.locator(".dash-card-body").first()).toHaveCSS("border-top-left-radius", "0px");
    await expect(page.locator(".dash-guest")).toBeVisible();
    const cards = page.locator(".dash-card");
    await expect(cards.locator("a")).toHaveCount(8);
    expect(await cards.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual([
      "/cs/kurzy", "/cs#hrat", "/cs/zebricky", "/cs/stale-hry/mazlicci",
      "/cs/profil#sbirka", "/cs/profil#ukoly", "/cs/parta", "/cs/obchod",
    ]);
    const misaligned = await cards.evaluateAll(items => items.filter(item => {
      const card = item.getBoundingClientRect();
      const link = item.querySelector(".dash-card-link").getBoundingClientRect();
      const art = item.querySelector(".play-scene-art").getBoundingClientRect();
      const text = item.querySelector(".dash-card-body").getBoundingClientRect();
      return item.querySelectorAll("a, button").length !== 1 ||
        card.width - link.width > 4 || card.height - link.height > 5 ||
        ["top", "bottom", "left", "right"].some(edge => Math.abs(art[edge] - link[edge]) > 1) ||
        Math.abs(text.left + text.right - link.left - link.right) > 2 ||
        Math.abs(text.top + text.bottom - link.top - link.bottom) > 2;
    }).map(item => item.dataset.tone));
    expect(misaligned).toEqual([]);
    if (width < 1024) await page.locator(".dash-menu-btn").click();
    const settings = page.locator(".dash-customize");
    await expect(settings).toHaveText("Nastavení");
    await expect(settings).toHaveAttribute("href", "/cs/nastaveni");
    await expect(settings).toBeVisible();
    if (width < 1024) {
      await page.keyboard.press("Escape");
      await expect(page.locator(".dash-menu-btn")).toBeFocused();
    } else {
      const sidebar = page.locator(".dash-side-nav");
      const nav = await sidebar.boundingBox();
      const button = await settings.boundingBox();
      expect(nav.y + nav.height - button.y - button.height).toBeLessThan(30);
      const toggle = page.getByRole("button", { name: "Sbalit postranní panel" });
      await toggle.press("Enter");
      const expand = page.getByRole("button", { name: "Rozbalit postranní panel" });
      await expect(expand).toHaveAttribute("aria-expanded", "false");
      await expect(expand).toBeFocused();
      await expect(settings).toBeHidden();
      await expect(sidebar).toHaveCSS("width", "22px");
      await expand.press("Enter");
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(sidebar).toHaveCSS("width", `${nav.width}px`);
      await expect(settings).toBeVisible();
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".dash-card").first()).toHaveCSS("animation-name", "none");
    // Stress long localized labels and the user's larger text preference.
    await page.locator(".dash").evaluate(el => {
      document.documentElement.style.fontSize = "125%";
      for (const title of el.querySelectorAll(".dash-card-title")) title.textContent += " — dlouhý název karty";
    });
    const overflow = await page.locator(".dash-card-body, .dash-card-action, .dash-card-foot").evaluateAll(es => es.filter(el => {
      const card = el.closest(".dash-card").getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return el.scrollWidth > el.clientWidth + 1 || rect.left < card.left || rect.right > card.right;
    }).map(el => el.className));
    expect(overflow).toEqual([]);
    expect(await page.locator(".dash").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test("overview artwork loads and the shared footer is visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date("2026-07-01T12:00:00Z"));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
  await page.goto("/cs/prehled");
  await page.getByRole("button", { name: "Odmítnout", exact: true }).click();

  const dimensions = await page.evaluate(async path => {
    const image = new Image();
    image.src = path;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, spaceArtworkPath);
  expect(dimensions).toEqual([3840, 2160]);

  const scenes = page.locator(".dash-card .play-scene-art");
  await expect(scenes).toHaveCount(8);
  const art = await scenes.evaluateAll(items => items.map(el => {
    const layers = el.querySelectorAll('svg[shape-rendering="crispEdges"]');
    if (layers.length !== 2) return null;
    const frame = el.getBoundingClientRect();
    const terrain = layers[0].getBoundingClientRect();
    // Framing may crop the terrain to keep clouds off the center; no edge can be bare.
    return terrain.left <= frame.left + 1 && terrain.right >= frame.right - 1 &&
      terrain.height === frame.height && layers[1].clientWidth > 0 ? layers[1].innerHTML : null;
  }));
  expect(art).not.toContain(null);
  expect(new Set(art).size).toBe(8);

  const footer = page.locator("footer.site-footer");
  await expect(footer.locator(".sf-scene")).toBeVisible();
  const lake = footer.locator(".sf-scene img");
  await lake.scrollIntoViewIfNeeded();
  await expect.poll(() => lake.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(footer.getByRole("navigation")).toBeVisible();
  expect(await footer.evaluate(el => getComputedStyle(el, "::before").backgroundImage)).toContain("linear-gradient");

  await page.emulateMedia({ forcedColors: "active" });
  expect(await page.locator(".dash").evaluate(el => getComputedStyle(el, "::before").display)).toBe("none");
});
