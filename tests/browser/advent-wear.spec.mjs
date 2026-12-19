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
    const door = page.getByRole("button", { name: cs ? /^Den 6\./ : /^Day 6\./ });
    await door.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: cs ? "Ozdoba na 6. prosince" : "Day 6 ornament" });
    const button = dialog.locator(".advent-wear");
    await expect(button).toBeFocused();
    const action = cs ? "Použít rámeček „Cukrová hůl“" : "Use the Candy cane frame";
    await expect(button).toHaveAccessibleName(action);
    await page.keyboard.press("Enter");
    await expect.poll(() => calls).toBe(1);
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveText(cs ? "Nastavuji rámeček „Cukrová hůl“…" : "Applying the Candy cane frame…");
    await expect(dialog.getByRole("status")).toBeEmpty();
    const pendingColor = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect(button).toBeFocused({ timeout: 800 });
    await page.keyboard.press("Space");
    expect(calls).toBe(1);
    releaseFirst();
    if (failureFirst) {
      await expect(dialog.getByRole("alert")).toHaveText("Could not apply the Candy cane frame. Try again.");
      await expect(button).toHaveAccessibleName(action);
      await expect(button).toBeEnabled();
      await expect(button).toBeFocused({ timeout: 800 });
      await page.keyboard.press("Enter");
    }
    const result = cs ? "Používáš rámeček „Cukrová hůl“" : "Using the Candy cane frame";
    await expect(button).toHaveText(result);
    await expect(button).not.toHaveAttribute("aria-busy", "true");
    await expect(button).not.toHaveCSS("background-color", pendingColor);
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await expect(button).toBeFocused({ timeout: 800 });
    await expect(dialog.getByRole("status")).toHaveText(result);
    await page.keyboard.press("Enter");
    expect(calls).toBe(failureFirst ? 2 : 1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(door).toBeFocused();
  });
}

test("Czech Advent rewards name the object, including the winter avatar", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  const applied = [];
  await page.route(/\/api\/profil(?:\?|$)/, (route) => {
    if (route.request().method() !== "POST") return route.fulfill({ json: account });
    applied.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: true } });
  });
  const gifts = new Map([
    [6, ["rámeček „Cukrová hůl“"]],
    [9, ["titul „Snílek“"]],
    [12, ["pozadí „Sníh“"]],
    [14, ["titul „Přítel víl“"]],
    [16, ["zimního avatara"]],
    [18, ["rámeček „Ledové krystaly“"]],
    [20, ["pozadí „Polární záře“"]],
    [21, ["titul „Světluška“"]],
    [22, ["avatara „Víla“"]],
    [24, ["pozadí „Vánoční vesnička“", "avatara „Skřítek“"]],
  ]);
  await page.route("**/api/advent", (route) => route.fulfill({ json: { active: true, today: 24, opened: [...gifts.keys()] } }));
  await page.goto("/cs");
  for (const [day, names] of gifts) {
    const door = page.locator(".advent-door").nth(day - 1);
    if (day === 16) await expect(door).toHaveAccessibleName(/zimní avatar/);
    await door.click();
    const buttons = page.getByRole("dialog").locator(".advent-wear");
    await expect(buttons).toHaveText(names.map((name) => `Použít ${name}`));
    if (day === 16) {
      await buttons.click();
      await expect(buttons).toHaveAccessibleName("Používáš zimního avatara");
    }
    await page.keyboard.press("Escape");
  }
  expect(applied).toEqual([{ avatar: "winter" }]);
});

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
  const door = page.getByRole("button", { name: /^Day 24\./ });
  await door.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Day 24 ornament" });
  const prizes = dialog.getByRole("listitem");
  const banner = prizes.nth(0).getByRole("button");
  const avatar = prizes.nth(1).getByRole("button");
  await expect(banner).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(prizes.nth(0).getByRole("status")).toHaveText("Using the Christmas village banner");
  await expect(prizes.nth(1).getByRole("status")).toBeEmpty();
  await expect(banner).toBeFocused();
  await expect(avatar).toBeEnabled();
  await page.keyboard.press("Tab");
  await expect(avatar).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(prizes.nth(1).getByRole("status")).toHaveText("Using the Gnome avatar");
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
    const door = page.getByRole("button", { name: /^Den 24\./ });
    await door.tap();
    const dialog = page.getByRole("dialog", { name: "Ozdoba na 24. prosince" });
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

test("Advent claims a missed gift once, replays collected doors locally, and keeps future days locked", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2026-12-15T12:00:00Z"));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route(/\/api\/profil(?:\?|$)/, (route) => route.fulfill({ json: account }));
  const posted = [];
  let today = 15;
  const opened = [6];
  await page.route("**/api/advent", (route) => {
    if (route.request().method() === "POST") {
      const day = route.request().postDataJSON().day;
      posted.push(day);
      expect(opened).not.toContain(day);
      expect(day).toBeLessThanOrEqual(today);
      opened.push(day);
      return route.fulfill({ json: { ok: true, day, amount: 25, items: [], opened, today } });
    }
    return route.fulfill({ json: { active: true, today, opened, year: 2026 } });
  });
  await page.goto("/cs");
  const calendar = page.locator(".home-advent");
  const door = (day) => calendar.locator(".advent-door").nth(day - 1);
  const dialog = calendar.getByRole("dialog");
  await expect(calendar.locator(".is-ready")).toHaveCount(14);
  await expect(calendar.locator(".advent-count")).toContainText("Ozdoby 1 z 24");
  await expect(door(15)).toHaveClass(/is-suggested/);
  await expect(door(16)).toBeDisabled();
  await door(16).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await door(6).click();
  await expect(dialog.locator(".advent-wear")).toBeFocused();
  await expect(dialog.locator(".advent-review")).toContainText("bez odměny");
  await page.keyboard.press("Escape");
  expect(posted).toEqual([]);

  await door(12).focus();
  await page.keyboard.press("Enter");
  await expect(dialog.locator(".advent-points")).toContainText("+25");
  await expect(dialog.locator(".advent-wear")).toBeFocused();
  await dialog.locator(".advent-quiz-option").first().click();
  await expect(dialog.locator(".advent-quiz-why")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(door(12)).toBeFocused();
  await expect(door(12).locator(".advent-ornament-art")).toHaveCount(1);
  await door(12).click();
  await expect(dialog.locator(".advent-review")).toContainText("bez odměny");
  await expect(dialog.locator(".advent-points")).toHaveCount(0);
  await expect(dialog.locator(".advent-quiz-option").first()).toBeEnabled();
  await page.keyboard.press("Escape");

  await door(15).click();
  await expect(dialog.locator(".advent-collection")).toContainText("Dárek s mašlí");
  await expect(calendar.locator(".advent-count")).toContainText("Ozdoby 3 z 24");
  await page.keyboard.press("Escape");
  await expect(door(14)).toHaveClass(/is-suggested/);
  await door(15).click();
  await expect(dialog.locator(".advent-note")).toContainText("Dárek už máš");
  await page.keyboard.press("Escape");

  today = 26;
  await page.clock.setFixedTime(new Date("2026-12-26T21:59:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(door(24)).toHaveClass(/is-suggested/);
  await expect(calendar.locator(".advent-status")).toContainText("číslo 24");
  await door(24).click();
  await expect(dialog.locator(".advent-collection")).toContainText("Zlatá hvězda");
  await page.keyboard.press("Escape");
  await expect(door(23)).toHaveClass(/is-suggested/);
  await door(24).click();
  await expect(dialog.locator(".advent-points")).toHaveCount(0);
  expect(posted).toEqual([12, 15, 24]);
});

test("Advent ornaments fit the tree and the star crowns all 24 rewards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: account }));
  const opened = Array.from({ length: 24 }, (_, i) => i + 1);
  await page.route("**/api/advent", route => route.fulfill({ json: { active: true, today: 24, opened } }));
  await page.goto("/cs");
  const dates = page.locator(".advent-crown button");
  await expect(dates).toHaveCount(24);
  await expect(dates.last()).toHaveAccessibleName(/Zlatá hvězda/);
  const positions = await dates.locator(".advent-ornament-art").evaluateAll(icons =>
    icons.map(icon => getComputedStyle(icon).backgroundPosition));
  expect(new Set(positions).size).toBe(24);
  for (const width of [320, 390, 768, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await dates.evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().toJSON()));
    for (const [i, box] of boxes.entries()) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      for (const other of boxes.slice(i + 1)) {
        expect(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top).toBe(true);
      }
    }
    expect(boxes.slice(0, -1).every(box => box.top > boxes.at(-1).top)).toBe(true);
  }
});

test("Advent shows the scene while the profile and then the ornaments are pending", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.clock.setFixedTime(new Date("2026-12-17T12:00:00Z"));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let releaseProfile, releaseCalendar;
  const profile = new Promise(resolve => { releaseProfile = resolve; });
  const calendar = new Promise(resolve => { releaseCalendar = resolve; });
  await page.route(/\/api\/profil(?:\?|$)/, async route => {
    await profile;
    await route.fulfill({ json: { ...account, userId: "advent-player" } });
  });
  await page.route("**/api/advent", async route => {
    expect(route.request().method()).toBe("GET");
    await calendar;
    await route.fulfill({ json: { active: true, today: 17, opened: [5] } });
  });

  await page.goto("/cs#advent", { waitUntil: "domcontentloaded" });
  const tree = page.locator("#advent");
  const scene = tree.locator(".advent-town");
  await expect(tree).toHaveAttribute("aria-busy", "true");
  await expect(tree.getByText("Načítám tvoje ozdoby…")).toBeVisible();
  await expect(tree.locator(".advent-ornament-art")).toHaveCount(24);
  await expect(tree.locator("button, a")).toHaveCount(0);
  await expect(scene).toBeVisible();
  const height = await scene.evaluate(el => el.offsetHeight);

  const request = page.waitForRequest("**/api/advent");
  releaseProfile();
  await request;
  await expect(tree).toHaveAttribute("aria-busy", "true");
  await expect(tree.locator("button, a")).toHaveCount(0);
  const art = await scene.locator("img").elementHandle();
  releaseCalendar();
  await expect(tree).toHaveAttribute("aria-busy", "false");
  await expect(tree.locator(".advent-door")).toHaveCount(24);
  await expect(tree.locator(".advent-ornament-art")).toHaveCount(1);
  expect(await scene.evaluate(el => el.offsetHeight)).toBe(height);
  expect(await art.evaluate(el => el.isConnected)).toBe(true);
});

test("guests see a decorated Advent tree with no claim controls", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-17T12:00:00Z"));
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: { loggedIn: false } }));
  await page.goto("/cs#advent");
  const tree = page.locator("#advent");
  await expect(tree).toBeInViewport();
  await tree.locator(".advent-town-art").evaluate(image => image.decode());
  await expect(tree.locator(".advent-ornament-art")).toHaveCount(24);
  await expect(tree.locator("button, .advent-count")).toHaveCount(0);
  await expect(tree.getByRole("link", { name: "Přihlásit se" })).toHaveAttribute("href", "/cs/prihlaseni?next=%2Fcs%2F%23advent");
  await page.clock.setFixedTime(new Date("2026-12-26T23:00:00Z"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(tree).toHaveCount(0);
});

test("a failed ornament request offers retry without claiming anything", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-17T12:00:00Z"));
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route(/\/api\/profil(?:\?|$)/, route => route.fulfill({ json: account }));
  let offline = true;
  await page.route("**/api/advent", route => {
    expect(route.request().method()).toBe("GET");
    return offline ? route.fulfill({ status: 503 }) : route.fulfill({ json: { active: true, today: 17, opened: [5] } });
  });
  await page.goto("/cs#advent");
  const tree = page.locator("#advent");
  await expect(tree.locator(".advent-preview")).toBeVisible();
  offline = false;
  await tree.getByRole("button", { name: "Načíst znovu" }).click();
  await expect(tree.locator(".advent-door")).toHaveCount(24);
  await expect(tree.locator(".advent-ornament-art")).toHaveCount(1);
});
