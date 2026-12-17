import { expect, test } from "@playwright/test";

// The footer has its own landscape, including while the seasonal homepage is active.
for (const [width, route] of [[320, "/fr/o-nas"], [390, "/cs"], [820, "/de/o-nas"], [1280, "/en"]]) {
  test(`the footer lake and large-text controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.clock.setFixedTime(new Date("2026-12-03T12:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    await page.goto(route);
    const footer = page.locator("footer.site-footer");
    const scene = footer.locator(".sf-scene");
    const image = scene.locator("img");
    await expect(scene).toHaveAttribute("aria-hidden", "true");
    await footer.scrollIntoViewIfNeeded();
    await expect(image).toHaveCSS("object-fit", "cover");
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    const path = await image.evaluate(img => new URL(img.currentSrc).pathname);
    expect(path).toBe(width < 640 ? "/brand/footer-lake-mobile.webp" : "/brand/footer-lake.webp");
    await page.evaluate(() => document.fonts.ready);
    const bounds = await footer.boundingBox();
    const picture = await image.boundingBox();
    for (const edge of ["x", "y", "width", "height"]) {
      expect(picture[edge]).toBeCloseTo(bounds[edge], 0);
    }

    // The footer clips overflow, so measure actual targets and their neighbors.
    const problems = await footer.locator("a:visible, button:visible").evaluateAll(items => {
      const boxes = items.map(el => el.getBoundingClientRect());
      return items.filter((el, i) => {
        const { left, right, top, bottom, height } = boxes[i];
        return left < -1 || right > innerWidth + 1 || height < 44 ||
          el.scrollWidth > el.clientWidth + 1 ||
          boxes.slice(i + 1).some(other =>
            other.left < right && other.right > left && other.top < bottom && other.bottom > top);
      }).map(el => el.innerText);
    });
    expect(problems).toEqual([]);

    // Reading order follows the new panel: logo, email, legal links, then partners.
    await footer.locator(".sf-logo").focus();
    await page.keyboard.press("Tab");
    await expect(footer.locator(".sf-email")).toBeFocused();
    await page.keyboard.press("Tab");
    const navigation = footer.getByRole("navigation");
    await expect(navigation.getByRole("link").first()).toBeFocused();
    await navigation.getByRole("button").focus();
    await page.keyboard.press("Tab");
    const proPath = `/${route.split("/")[1]}/pro`;
    await expect(footer.locator(`a[href="${proPath}"]`)).toHaveCount(0);
    if (width >= 1280) {
      const shortcut = page.locator(".site-header .header-shop");
      await expect(shortcut).toBeVisible();
      await expect(shortcut).toHaveAttribute("href", proPath);
    }
    await expect(footer.locator(".sf-partner").first()).toBeFocused();
    await footer.locator(".sf-instagram").focus();
    await page.keyboard.press("Tab");
    const guide = footer.locator(".page-guide-trigger");
    if (route.includes("/o-nas")) {
      await expect(guide).toBeFocused();
      await page.keyboard.press("Tab");
    } else {
      await expect(guide).toHaveCount(0);
    }
    await expect(footer.locator(".sf-top")).toBeFocused();
    const locale = route.split("/")[1];
    await expect(footer.locator(`a[href="/${locale}/kurzy"], a[href="/${locale}/materialy"]`)).toHaveCount(0);
  });
}

test("footer, guide and header share the same lift and honor both motion preferences", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto("/cs/o-nas");
  const controls = [".site-search-link", ".sf-about", ".sf-top", ".page-guide-trigger"].map(selector => page.locator(selector));
  for (const control of controls) {
    await control.hover();
    await expect(control).toHaveCSS("translate", "0px -2px");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(controls.at(-1)).toHaveCSS("translate", "none");
  await page.locator("html").evaluate(el => el.dataset.motion = "off");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const control of controls) {
    await control.hover();
    await expect(control).toHaveCSS("translate", "none");
  }
});
