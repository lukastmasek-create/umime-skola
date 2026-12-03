import { expect, test } from "@playwright/test";

test("game card glints and the resume arrow pause offscreen", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 360 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:last-course", JSON.stringify({
      category: "zakladni", course: "zlomky", title: "Zlomky", kind: "overview", difficulty: null, at: Date.now(),
    }));
  });
  await page.goto("/cs");
  const lobby = page.locator("#hrat");
  await lobby.evaluate(el => el.scrollIntoView());
  await expect(lobby.getByRole("tab")).toHaveCount(3);
  const items = [
    [lobby.getByRole("tabpanel").locator(".home-destination-art").first(), "::before"],
    [lobby.locator(".home-game-shortcuts .home-destination-art").first(), "::before"],
    [lobby.locator(".home-continue .home-dashboard-entry-link"), "::after"],
    [lobby.getByRole("tabpanel").locator(".home-destination-art img").first(), null],
  ];
  const sample = () => Promise.all(items.map(([pick, pseudo]) => pick.evaluate((el, part) => {
    const css = getComputedStyle(el, part);
    return [css.animationName, css.animationPlayState];
  }, pseudo)));
  const names = ["home-art-glint", "home-art-glint", "home-arrow-nudge", "home-art-drift"];
  const expected = (playState) => names.map(name => [name, playState]);
  await expect.poll(sample).toEqual(expected("running"));
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(lobby).toHaveClass(/anim-idle/);
  await expect.poll(sample).toEqual(expected("paused"));
  await lobby.getByRole("tab").first().scrollIntoViewIfNeeded();
  await expect(lobby).not.toHaveClass(/anim-idle/);
  await expect.poll(sample).toEqual(expected("running"));

  const tabs = lobby.getByRole("tab");
  await tabs.first().press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(lobby.getByRole("tabpanel").getByRole("link").first()).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await sample()).map(([name]) => name)).toEqual(names.map(() => "none"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await lobby.evaluate(el => el.scrollIntoView());
  await expect(lobby.getByRole("tab")).toHaveCount(3);
  await expect.poll(async () => (await sample()).map(([name]) => name)).toEqual(names.map(() => "none"));
});
