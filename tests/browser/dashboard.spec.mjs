import { test, expect } from "@playwright/test";

for (const width of [320, 390, 1024, 1440]) {
  test(`overview cards and settings fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto("/cs/prehled");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    const landscape = page.locator(".dash-landscape img");
    const landscapeFile = width < 640 ? "landscape-mobile.webp" : "landscape.webp";
    await expect.poll(() => landscape.evaluate(img => img.naturalWidth)).toBe(width < 640 ? 480 : 960);
    expect(await landscape.evaluate(img => img.currentSrc)).toContain(landscapeFile);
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
    const overflow = await page.locator(".dash-card-body, .dash-card-action, .dash-sublinks a").evaluateAll(es => es.filter(el => {
      const card = el.closest(".dash-card").getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return el.scrollWidth > el.clientWidth + 1 || rect.left < card.left || rect.right > card.right;
    }).map(el => el.className));
    expect(overflow).toEqual([]);
    expect(await page.locator(".dash").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test("overview artwork loads and ambient animation respects motion settings", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
  await page.goto("/cs/prehled");
  await page.getByRole("button", { name: "Odmítnout", exact: true }).click();

  const scene = page.locator(".dash-hero-scene");
  const voxy = scene.locator(".dash-hero-voxy");
  const cat = scene.locator(".dash-hero-cat");
  const skyAnimation = () => page.locator(".dash-night-sky").evaluate(el => getComputedStyle(el, "::before").animationName);
  await expect.poll(skyAnimation).toBe("dash-sky-drift");
  await expect(voxy).toHaveCSS("animation-name", "dash-hero-voxy-walk");
  await expect(cat).toHaveCSS("animation-name", "dash-hero-cat-walk");

  const cards = page.locator(".dash-card-art img");
  await expect(cards).toHaveCount(8);
  const sources = new Set();
  for (const art of await cards.all()) {
    await art.scrollIntoViewIfNeeded();
    await expect.poll(() => art.evaluate(img => img.naturalWidth)).toBe(504);
    sources.add(await art.getAttribute("src"));
  }
  expect(sources.size).toBe(8);
  await expect(voxy).toHaveCSS("animation-play-state", "paused");

  await scene.scrollIntoViewIfNeeded();
  await expect(voxy).toHaveCSS("animation-play-state", "running");
  await page.locator(".dash-menu-btn").click();
  await expect(page.locator(".dash-nav-art")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(voxy).toHaveCSS("animation-name", "none");
  await expect(cat).toHaveCSS("animation-name", "none");
  await expect.poll(skyAnimation).toBe("none");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => { document.documentElement.dataset.motion = "off"; });
  await expect(voxy).toHaveCSS("animation-name", "none");
  await expect.poll(skyAnimation).toBe("none");
});
