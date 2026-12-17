import { test, expect } from "@playwright/test";

const onest = /onest/i;
const pixel = /pixelify/i;

async function checkMenu(page, family) {
  const trigger = page.locator('.site-header button[aria-controls="mobile-menu"]');
  await trigger.click();
  const label = page.locator("#mobile-menu .menu-card-label:visible").first();
  await expect(label).toBeVisible();
  await expect(label).toHaveCSS("font-family", family);
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
}

for (const [locale, width, classic] of [["cs", 390, false], ["de", 1280, false], ["cs", 390, true]]) {
  test(`only home uses the saved display style: ${locale} ${width}px, classic=${classic}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(savedClassic => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      if (savedClassic) localStorage.setItem("font", "classic");
    }, classic);
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);
    const home = page.locator("#home-title");
    await expect(home).toHaveCSS("font-family", classic ? onest : /rubik/i);
    await checkMenu(page, classic ? onest : pixel);

    // About shares .home-px, not the actual homepage marker. The header persists.
    await page.locator(`footer a[href="/${locale}/o-nas"]`).click();
    await expect(page.locator("main h1")).toHaveCSS("font-family", onest);
    await checkMenu(page, onest);
    const fonts = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return ["heading", "pixel", "hero", "display", "arcade", "handwritten"]
        .map(name => root.getPropertyValue(`--font-${name}`).trim());
    });
    for (const font of fonts) expect(font).toMatch(onest);

    await page.locator("header .site-logo").click();
    await expect(home).toHaveCSS("font-family", classic ? onest : /rubik/i);
    await checkMenu(page, classic ? onest : pixel);
  });
}

test("the interior font does not require JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/uk/o-nas");
    await expect(page.locator("main h1")).toHaveCSS("font-family", onest);
  } finally {
    await page.close();
  }
});
