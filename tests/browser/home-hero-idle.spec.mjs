import { expect, test } from "@playwright/test";

test("homepage hero decoration uses a single entrance and respects motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const hero = page.locator(".gradient-hero");
  const effects = [
    [hero.locator(".home-hero-action-depth").first(), null, "home-hero-arrive"],
    [hero.locator(".home-hero-action-depth").last(), null, "home-hero-arrive"],
    [hero.locator(".home-hero-title > .hero-w").first(), null, "home-hero-word-rise"],
    [hero.locator(".home-hero-title-accent .hero-w").first(), null, "home-hero-word-settle"],
    [hero.locator(".home-hero-title-accent"), "::before", "home-hero-glow-bloom"],
    [hero.locator(".home-hero-lead"), null, "home-hero-lead-reveal"],
  ];
  const read = ([locator, pseudo]) => locator.evaluate((el, part) => {
    const css = getComputedStyle(el, part);
    return [css.animationName, css.animationIterationCount, css.animationPlayState];
  }, pseudo);
  for (const effect of effects) await expect.poll(() => read(effect)).toEqual([effect[2], "1", "running"]);

  for (const selector of [".home-hero-action--gold", ".home-hero-action--sky", ".home-dashboard-entry-link"]) {
    await expect.poll(async () => (await read([page.locator(selector), "::after"]))[0]).toBe("none");
  }

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(hero).toHaveClass(/anim-idle/);
  for (const effect of effects) await expect.poll(async () => (await read(effect))[2]).toBe("paused");

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(hero).not.toHaveClass(/anim-idle/);
  for (const effect of effects) await expect.poll(async () => (await read(effect))[2]).toBe("running");

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const effect of effects) await expect.poll(async () => (await read(effect))[0]).toBe("none");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  for (const effect of effects) {
    await expect.poll(async () => (await read(effect))[0]).toBe("none");
  }
});

test("the winter town follows local time and holds still with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.clock.install({ time: new Date("2026-12-10T12:00:00Z") });
  await page.goto("/cs");
  const town = page.locator(".winter-world canvas");
  await town.scrollIntoViewIfNeeded();
  const frame = () => town.evaluate(canvas => canvas.toDataURL());
  await expect.poll(() => town.evaluate(c => c.getContext("2d").getImageData(0, 0, 1, 1).data[3])).toBe(255);
  const day = await frame();
  await page.clock.fastForward(1000);
  expect(await frame()).toBe(day);
  await page.clock.fastForward(12 * 60 * 60 * 1000);
  expect(await frame()).not.toBe(day);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const first = await frame();
  await expect.poll(frame).not.toBe(first);
});

for (const [width, height, reducedMotion] of [[390, 844, "reduce"], [1280, 800, "no-preference"], [1024, 1900, "reduce"]]) {
  test(`scrolling follows the homepage scenery both ways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto("/cs");
    const header = page.locator("header.site-header");
    await expect(header).toHaveAttribute("data-realm", "heaven");
    await expect(page.locator(".descent-earth + .winter-world + .descent-depths")).toHaveCount(1);
    await expect(page.locator(".descent-scene[aria-hidden=true] canvas")).toHaveCount(4);
    await expect(page.locator(".descent-earth .descent-layer")).toHaveCSS("position", reducedMotion === "reduce" ? "relative" : "sticky");
    await page.evaluate(() => document.fonts.ready);
    const sky = page.locator(".descent-sky canvas");
    await expect.poll(() => sky.evaluate(c => c.height)).toBeGreaterThan(150);
    if (reducedMotion === "reduce") {
      const still = await sky.evaluate(c => c.toDataURL());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      expect(await sky.evaluate(c => c.toDataURL())).toBe(still);
    } else {
      const before = await sky.evaluate(c => c.toDataURL());
      await expect.poll(() => sky.evaluate((c, initial) => c.toDataURL() !== initial, before)).toBe(true);
    }
    const valley = () => page.locator(".descent-earth").evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
    await valley();
    await expect(header).toHaveAttribute("data-realm", "earth");
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-realm", "depths");
    await expect(header).toHaveCSS("--depths-progress", "1.000");
    await valley();
    await expect(header).toHaveAttribute("data-realm", "earth");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-realm", "heaven");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
