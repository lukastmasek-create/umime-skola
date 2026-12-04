import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", title: null,
  points: 20, school: null, unlocks: ["frame-candy"], level: 1,
  xp: 20, percent: 10, neededForNext: 200, intoLevel: 20,
};

for (const [locale, width, failureFirst] of [["cs", 390, false], ["en", 1280, true]]) {
  test(`keyboard can equip the first Advent wearable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    let calls = 0;
    let releaseFirst;
    const first = new Promise((resolve) => { releaseFirst = resolve; });
    await page.route(/\/api\/profil(?:\?|$)/, async (route) => {
      if (route.request().method() !== "POST") return route.fulfill({ json: account });
      calls += 1;
      expect(route.request().postDataJSON()).toEqual({ frame: "candy" });
      if (calls === 1) await first;
      const fail = failureFirst && calls === 1;
      return route.fulfill({ status: fail ? 500 : 200, json: { ok: !fail } });
    });
    await page.route("**/api/advent", (route) => route.fulfill({ json: { active: true, today: 6, opened: [6] } }));
    await page.goto(`/${locale}`);
    const cs = locale === "cs";
    const door = page.getByRole("button", { name: cs ? /^Okénko 6\./ : /^Door 6\./ });
    await door.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: cs ? "Dárek z okénka 6" : "Gift from door 6" });
    const button = dialog.locator(".advent-wear");
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => calls).toBe(1);
    await expect(button).toBeDisabled();
    await expect(button).toBeFocused({ timeout: 800 });
    await page.keyboard.press("Space");
    expect(calls).toBe(1);
    releaseFirst();
    if (failureFirst) {
      await expect(dialog.getByRole("alert")).toHaveText("Could not wear it.");
      await expect(button).toBeEnabled();
      await expect(button).toBeFocused({ timeout: 800 });
      await page.keyboard.press("Enter");
    }
    const result = cs ? "Nasazeno: Cukrová hůl" : "Worn: Candy cane";
    await expect(button).toHaveText(result);
    await expect(button).toBeFocused({ timeout: 800 });
    await expect(dialog.getByRole("status")).toHaveText(result);
    await page.keyboard.press("Enter");
    expect(calls).toBe(failureFirst ? 2 : 1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(door).toBeFocused();
  });
}

test("the two final-door wearables keep independent controls and status", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  const applied = [];
  await page.route(/\/api\/profil(?:\?|$)/, (route) => {
    if (route.request().method() !== "POST") return route.fulfill({ json: account });
    applied.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/advent", (route) => route.fulfill({ json: { active: true, today: 24, opened: [24] } }));
  await page.goto("/en");
  const door = page.getByRole("button", { name: /^Door 24\./ });
  await door.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Gift from door 24" });
  const prizes = dialog.getByRole("listitem");
  const banner = prizes.nth(0).getByRole("button");
  const avatar = prizes.nth(1).getByRole("button");
  await expect(banner).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(prizes.nth(0).getByRole("status")).toHaveText(/^Worn:/);
  await expect(prizes.nth(1).getByRole("status")).toBeEmpty();
  await expect(banner).toBeFocused();
  await expect(avatar).toBeEnabled();
  await page.keyboard.press("Tab");
  await expect(avatar).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(prizes.nth(1).getByRole("status")).toHaveText(/^Worn:/);
  await expect(avatar).toBeFocused();
  expect(applied).toEqual([{ banner: "christmas" }, { avatar: "skritek" }]);
  await page.keyboard.press("Escape");
  await expect(door).toBeFocused();
});

test("Advent Close stays reachable on a short phone while the gift scrolls", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 480 }, hasTouch: true, isMobile: true });
  try {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("motion", "off");
      localStorage.setItem("fontSize", "large");
    });
    let writes = 0;
    await page.route(/\/api\/profil(?:\?|$)/, (route) => {
      if (route.request().method() === "POST") writes += 1;
      return route.fulfill({ json: account });
    });
    await page.route("**/api/advent", (route) => route.fulfill({ json: { active: true, today: 24, opened: [24] } }));
    await page.goto("/cs");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.locator("html")).toHaveAttribute("data-font-size", "large");
    const door = page.getByRole("button", { name: /^Okénko 24\./ });
    await door.tap();
    const dialog = page.getByRole("dialog", { name: "Dárek z okénka 24" });
    const close = dialog.getByRole("button", { name: "Zavřít", exact: true });
    await expect(close).toBeInViewport({ ratio: 1 });
    const initialClose = await close.boundingBox();
    expect(initialClose.height).toBeGreaterThanOrEqual(44);
    const lastAnswer = dialog.locator(".advent-quiz-option").last();
    await lastAnswer.focus();
    await expect(lastAnswer).toBeInViewport({ ratio: 1 });
    await expect(close).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await close.boundingBox()).y - initialClose.y)).toBeLessThan(1);
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await close.tap();
    await expect(dialog).toHaveCount(0);
    expect(writes).toBe(0);
  } finally {
    await page.close();
  }
});
