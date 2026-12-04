import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", points: 20,
  school: null, level: 1, xp: 20, percent: 10, neededForNext: 200, intoLevel: 20,
};

async function openCelebration(page, locale, motionOff) {
  await page.setViewportSize({ width: 320, height: 420 });
  await page.emulateMedia({ reducedMotion: motionOff ? "no-preference" : "reduce" });
  await page.addInitScript((motionOff) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime-medals-seen", JSON.stringify({ matematika: -1, fyzika: -1 }));
    localStorage.setItem("fontSize", "large");
    if (motionOff) localStorage.setItem("motion", "off");
  }, motionOff);
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: account }));
  let release;
  const wait = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/predmety", async route => {
    await wait;
    return route.fulfill({ json: { loggedIn: true, subjects: {
      matematika: { total: 4, done: 1 }, fyzika: { total: 4, done: 2 },
    } } });
  });
  await page.goto(`/${locale}/profil`);
  const collection = page.locator("#profile-tab-collection");
  await collection.focus();
  await collection.press("Enter");
  await expect(collection).toHaveAttribute("aria-selected", "true");
  await expect(collection).toBeFocused();
  release();
  return collection;
}

test("Escape advances queued medals and restores keyboard focus after the last medal", async ({ page }) => {
  const collection = await openCelebration(page, "en", false);
  const dialog = page.getByRole("dialog", { name: "New medal!" });
  const button = dialog.getByRole("button", { name: "Awesome!" });
  await expect(dialog).toContainText("Bronze medal · Maths");
  await expect(button).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toContainText("Silver medal · Physics", { timeout: 5000 });
  await expect(button).toBeFocused();
  await collection.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(collection).toBeFocused();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("umime-medals-seen"))))
    .toMatchObject({ matematika: 0, fyzika: 1 });
});

test("Czech celebration buttons fit a short phone viewport with motion off", async ({ page }) => {
  const collection = await openCelebration(page, "cs", true);
  const dialog = page.getByRole("dialog", { name: "Nová medaile!" });
  const button = dialog.getByRole("button", { name: "Super!" });
  await expect(dialog.locator(".medal-pop")).toHaveCSS("animation-name", "none");
  await expect(button).toBeInViewport();
  await button.press("Enter");
  await expect(dialog).toContainText("Stříbrná medaile · Fyzika");
  await button.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(collection).toBeFocused();
});
