import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
});

test("homepage motion follows keyboard and touch selection", async ({ browser, page }) => {
  await page.goto("/cs");
  const hero = page.getByRole("heading", { level: 1 });
  await expect(hero.locator(":scope > .hero-w").first()).toHaveCSS("animation-name", "home-hero-word-rise");
  const action = page.locator(".home-hero-action--gold");
  await action.hover();
  await expect.poll(() => action.evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("home-action-sheen");

  await page.locator("#hrat").scrollIntoViewIfNeeded();
  const tablist = page.locator(".home-game-tabs");
  const tabs = tablist.getByRole("tab");
  const challenge = tabs.nth(1);
  const indicator = () => tablist.evaluate(el => getComputedStyle(el, "::after").translate);
  const initialPosition = await indicator();
  await challenge.scrollIntoViewIfNeeded();
  await expect(challenge).toBeInViewport({ ratio: 1 });
  await tabs.first().focus();
  await tabs.first().press("ArrowRight");
  await expect(challenge).toBeFocused();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect.poll(indicator).not.toBe(initialPosition);
  await expect(challenge.locator("svg")).toHaveCSS("animation-name", "home-tab-activate");

  const panel = page.getByRole("tabpanel");
  const secondStop = panel.getByRole("button").nth(1);
  await secondStop.focus();
  await secondStop.press("Space");
  await expect(secondStop).toBeFocused();
  await expect(secondStop).toHaveAttribute("aria-pressed", "true");
  await expect(secondStop.locator(".wm-squirrel")).toHaveCSS("animation-name", "wm-hop");
  await expect(panel.locator(".wm-art svg.home-game-scene")).toHaveCSS("animation-name", "wm-arrive");

  const phone = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    await phone.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    const mobile = await phone.newPage();
    await mobile.goto("/cs");
    await mobile.locator("#hrat").scrollIntoViewIfNeeded();
    const together = mobile.locator(".home-game-tabs").getByRole("tab").nth(2);
    await together.tap();
    await expect(together).toHaveAttribute("aria-selected", "true");
    await expect(mobile.locator(".home-game-tabs")).toHaveAttribute("data-tab", "together");
    const bounds = await mobile.locator(".home-hero-action, .home-dashboard-entry-link, .home-destination, .wm-stop, .wm-play").evaluateAll(controls =>
      controls.every(el => {
        const { left, right } = el.getBoundingClientRect();
        return left >= 0 && right <= innerWidth;
      }),
    );
    expect(bounds).toBe(true);
  } finally {
    await phone.close();
  }
});

test("the header underline and card feedback respect both motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 650 });
  await page.goto("/cs/kurzy");
  const header = page.locator("header.site-header");
  const underline = header.locator(".site-header-underline");
  const shade = underline.locator(".site-header-underline-shade");
  const revealedFraction = () => shade.evaluate(el => {
    const box = el.getBoundingClientRect();
    return (box.left - el.parentElement.getBoundingClientRect().left) / box.width;
  });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect.poll(revealedFraction).toBeCloseTo(0, 2);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(header).toHaveAttribute("data-scrolled", "");
  await expect.poll(revealedFraction).toBeCloseTo(1, 2);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(shade).toBeHidden();
  await expect(underline).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).not.toHaveAttribute("data-scrolled");
  const course = page.locator(".kc-card").nth(1);
  await course.focus();
  await expect(page.locator(".kc-rot [data-active]")).toHaveText(await course.getByRole("heading").innerText());
  const corners = course.locator(".motion-card-corners");
  await expect(corners).toHaveCSS("opacity", "1");
  await expect(corners).toHaveCSS("scale", "none");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.goto("/cs");
  await expect(page.locator(".home-hero-title .hero-w").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".home-hero-motes")).toBeHidden();
  await page.locator("#hrat").scrollIntoViewIfNeeded();
  const challenge = page.locator(".home-game-tabs").getByRole("tab").nth(1);
  await challenge.click();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await expect(challenge.locator("svg")).toHaveCSS("animation-name", "none");
  const panel = page.getByRole("tabpanel");
  const stop = panel.getByRole("button").nth(1);
  await stop.click();
  await expect(stop).toHaveAttribute("aria-pressed", "true");
  await expect(panel.locator(".wm-art svg.home-game-scene")).toHaveCSS("animation-name", "none");
  await expect(stop.locator(".wm-squirrel")).toHaveCSS("animation-name", "none");
  await expect(shade).toBeHidden();
  await expect(underline).toBeVisible();
});
