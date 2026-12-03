import { expect, test } from "@playwright/test";

test("homepage hero effects pause offscreen and resume when it returns", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const hero = page.locator(".gradient-hero");
  const effects = [
    [hero.locator(".home-hero-badge"), "::before", "home-gem-twinkle"],
    [hero.locator(".home-hero-action--gold"), "::after", "home-action-idle"],
    [hero.locator(".home-hero-action--violet"), "::after", "home-action-idle"],
    [hero.locator(".home-dashboard-entry-link"), "::after", "home-arrow-nudge"],
    [hero.locator(".home-hero-motes i").first(), null, "home-hero-mote"],
  ];
  const read = ([locator, pseudo]) => locator.evaluate((el, part) => {
    const css = getComputedStyle(el, part);
    return [css.animationName, css.animationPlayState];
  }, pseudo);
  for (const effect of effects) await expect.poll(() => read(effect)).toEqual([effect[2], "running"]);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(hero).toHaveClass(/anim-idle/);
  for (const effect of effects) await expect.poll(() => read(effect)).toEqual([effect[2], "paused"]);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(hero).not.toHaveClass(/anim-idle/);
  for (const effect of effects) await expect.poll(() => read(effect)).toEqual([effect[2], "running"]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const effect of effects) await expect.poll(async () => (await read(effect))[0]).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(hero.locator(".home-hero-motes")).toBeHidden();
  for (const effect of effects.filter(([, pseudo]) => pseudo)) {
    await expect.poll(async () => (await read(effect))[0]).toBe("none");
  }
});
