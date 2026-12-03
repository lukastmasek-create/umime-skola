import { expect, test } from "@playwright/test";

const catalogue = "/cs/kurzy/zakladni?q=zlomky";
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(catalogue);
});

function picker(page) {
  const track = page.locator(".gs-track");
  return {
    track, thumb: track.locator(".gs-thumb"), all: track.getByRole("link").first(),
    third: track.locator('a[href*="trida=3"]'),
  };
}

async function checkSelected(page, option, thumb, grade) {
  await expect(page).toHaveURL(url => url.searchParams.get("q") === "zlomky" && url.searchParams.get("trida") === grade);
  await expect(option).toHaveAttribute("aria-current", "page");
  await expect(option).toHaveAttribute("data-on", "");
  await expect.poll(async () => {
    const [target, indicator] = await Promise.all([option.boundingBox(), thumb.boundingBox()]);
    return target && indicator && Math.abs(target.x - indicator.x) <= 1 && Math.abs(target.width - indicator.width) <= 1;
  }).toBe(true);
}

test("grade thumb follows URL and selected link on Back and Forward", async ({ page }) => {
  const { thumb, all, third } = picker(page);
  await checkSelected(page, all, thumb, null);
  await third.click();
  await checkSelected(page, third, thumb, "3");
  await page.goBack();
  await checkSelected(page, all, thumb, null);
  await page.goForward();
  await checkSelected(page, third, thumb, "3");
});

test("opening a grade in a new tab does not change the original thumb", async ({ page }) => {
  const { thumb, all, third } = picker(page);
  const popupPromise = page.context().waitForEvent("page");
  await third.click({ modifiers: ["ControlOrMeta"] });
  const popup = await popupPromise;
  await expect(popup).toHaveURL(url => url.searchParams.get("q") === "zlomky" && url.searchParams.get("trida") === "3");
  await checkSelected(page, all, thumb, null);
  await popup.close();
});

test("scrubbing previews a grade and release navigates for real", async ({ page }) => {
  const { track, thumb, all, third } = picker(page);
  await checkSelected(page, all, thumb, null);
  const [from, to] = await Promise.all([all.boundingBox(), third.boundingBox()]);
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await expect(track).toHaveAttribute("data-scrubbing", "");
  await expect(third).toHaveAttribute("data-on", "");
  await expect(all).toHaveAttribute("aria-current", "page");
  await page.mouse.up();
  await checkSelected(page, third, thumb, "3");
  await page.goBack();
  await checkSelected(page, all, thumb, null);
});

test("thumb starts moving before a slow grade navigation completes", async ({ page }) => {
  const { thumb, all, third } = picker(page);
  await checkSelected(page, all, thumb, null);
  let release;
  let received = false;
  const paused = new Promise((resolve) => { release = resolve; });
  await page.route(url => url.pathname === "/cs/kurzy/zakladni" && url.searchParams.get("trida") === "3", async (route) => {
    received = true;
    await paused;
    await route.continue();
  });
  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(all).not.toBeFocused();
  await expect(all).toHaveAttribute("aria-current", "page");
  await third.focus();
  try {
    await page.keyboard.press("Enter");
    await expect.poll(() => received).toBe(true);
    await expect(third).toHaveAttribute("data-on", "");
    await expect(all).toHaveAttribute("aria-current", "page");
  } finally {
    release();
  }
  await checkSelected(page, third, thumb, "3");
});
