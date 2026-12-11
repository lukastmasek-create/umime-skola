import { expect, test } from "@playwright/test";

test("homepage hero decoration uses a single entrance and respects motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const hero = page.locator(".gradient-hero");
  const effects = [
    [hero, "::after", "home-hero-rays-in"],
    [hero.locator(".home-hero-action-depth").first(), null, "home-hero-arrive"],
    [hero.locator(".home-hero-action-depth").last(), null, "home-hero-arrive"],
    [hero.locator(".home-hero-title > .hero-w").first(), null, "home-hero-word-rise"],
    [hero.locator(".home-hero-title-accent .hero-w").first(), null, "home-hero-word-settle"],
    [hero.locator(".home-hero-title-accent"), "::before", "home-hero-glow-bloom"],
    [hero.locator(".home-hero-lead"), null, "home-hero-lead-reveal"],
    [hero.locator(".home-hero-motes i").first(), null, "home-hero-mote"],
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
  await expect(hero.locator(".home-hero-motes")).toBeHidden();
  for (const effect of effects.filter(([, , name]) => name !== "home-hero-mote")) {
    await expect.poll(async () => (await read(effect))[0]).toBe("none");
  }
});
