import { test, expect } from "@playwright/test";

const query = "?role=teacher&next=%2Ffr%2Ftymy";
const start = `/fr/registrace${query}`;
const finish = `/fr/prihlaseni${query}`;
const footer = (page) => page.locator(".harbor-switch a");
const skip = (page) => page.getByRole("button", { name: "Passer", exact: true });
const video = (page) => page.locator(".harbor-fx video");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    // Hold motion open so a real browser can exercise the control without racing the clip.
    HTMLMediaElement.prototype.play = () => Promise.resolve();
  });
  await page.route("https://challenges.cloudflare.com/**", route => route.abort());
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 600 } });

  test("Skip stays tappable in a short phone viewport without cutting the walk", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(start);
    await expect(skip(page)).toHaveCount(0);
    await footer(page).tap();
    const button = skip(page);
    await expect(button).toBeInViewport({ ratio: 1 });
    const box = await button.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(video(page)).toHaveJSProperty("playbackRate", 1.25);
    await button.tap();
    await expect(video(page)).toHaveJSProperty("playbackRate", 6);
    await expect(page).toHaveURL(url => url.pathname + url.search === start);
    await video(page).dispatchEvent("ended");
    await expect(page).toHaveURL(url => url.pathname + url.search === finish);
    await expect(page.getByRole("radio", { name: "Enseignant", exact: true })).toBeChecked();
  });
});

for (const key of ["Space", "Enter", "Escape"]) {
  test(`Skip is focused and responds to ${key}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(finish);
    await footer(page).press("Enter");
    await expect(skip(page)).toBeFocused();
    await expect(video(page)).toHaveJSProperty("playbackRate", 1.25);
    await page.keyboard.press(key);
    await expect(video(page)).toHaveJSProperty("playbackRate", 6);
    await video(page).dispatchEvent("ended");
    await expect(page).toHaveURL(url => url.pathname + url.search === start);
  });
}

for (const control of ["device", "site"]) {
  test(`Skip never appears with ${control} reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: control === "device" ? "reduce" : "no-preference" });
    if (control === "site") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    await page.goto(start);
    if (control === "site") await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await footer(page).press("Enter");
    await expect(page).toHaveURL(url => url.pathname + url.search === finish, { timeout: 3500 });
    await expect(skip(page)).toHaveCount(0);
  });
}
