import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Alexandrine de Saint-Exupéry", avatar: "robot", points: 12345,
  school: { name: "Collège international des sciences et des technologies", city: "Lyon" },
  level: 8, xp: 1624, percent: 71, neededForNext: 200, intoLevel: 142, rank: 27, players: 123456,
  unlocks: [], title: null,
  hud: { order: ["practice", "daily", "progress", "favorites", "recent"], hidden: ["progress"] },
};
const challenges = {
  streak: { current: 3, best: 7, doneToday: true, atRisk: false },
  todayXp: 33, weekKey: "2026-11-30", pet: null, cityCoins: 0, reviewDue: 0,
  quests: [{ id: "learn", target: 30, bonusXp: 15, progress: 30, done: true, claimed: false }],
  weekly: [], milestones: [], achievements: [],
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:profile-quality", "low");
    localStorage.setItem("fontSize", "large");
  });
  await page.route("**/api/tymy", route => route.fulfill({ json: { teams: [] } }));
  await page.route("**/api/denni-vyzvy", route => route.fulfill({ json: challenges }));
});

async function expectFit(controls) {
  const clipped = await controls.evaluateAll(items => {
    const boxes = items.map(el => el.getBoundingClientRect());
    return items.filter((el, i) => {
      const { left, right, top, bottom, height } = boxes[i];
      return left < -1 || right > innerWidth + 1 || height < 44 || el.scrollWidth > el.clientWidth + 1 ||
        boxes.slice(i + 1).some(other =>
          other.left < right && other.right > left && other.top < bottom && other.bottom > top);
    }).map(el => el.innerText);
  });
  expect(clipped).toEqual([]);
}

test("a guest can retry and return to the requested profile tab after sign-in or registration", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let fail = true;
  await page.route(/\/api\/profil(?:\?|$)/, route => {
    if (fail && !new URL(route.request().url()).search) {
      return route.fulfill({ status: 503, json: { error: "fixture" } });
    }
    return route.fulfill({ json: { loggedIn: false } });
  });
  await page.goto("/fr/profil#satnik");
  const guest = page.locator(".sx-guest");
  await expect(guest.getByRole("alert")).toBeVisible();
  fail = false;
  await guest.getByRole("button").click();
  const links = guest.getByRole("link");
  await expect(links).toHaveCount(2);
  for (const [index, path] of ["prihlaseni", "registrace"].entries()) {
    await expect(links.nth(index)).toHaveAttribute("href", "/fr/" + path + "?next=%2Ffr%2Fprofil%23sbirka");
  }
  await expectFit(links);
});

for (const [locale, width, height] of [["fr", 320, 568], ["de", 320, 690], ["cs", 1440, 960]]) {
  test(`profile tabs and wardrobe are reachable in ${locale} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    if (locale === "fr") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    else await page.emulateMedia({ reducedMotion: "reduce" });
    const renderErrors = [];
    page.on("pageerror", error => renderErrors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && message.text().includes("same key")) renderErrors.push(message.text());
    });
    const writes = [];
    await page.route(/\/api\/profil(?:\?|$)/, route => {
      if (route.request().method() !== "GET") writes.push(route.request().method());
      return route.fulfill({ json: account });
    });
    await page.goto(`/${locale}/profil`);
    const tabs = page.locator(".sx-switcher").getByRole("tab");
    const overview = page.locator("#sx-tab-overview");
    const collection = page.locator("#sx-tab-collection");
    await expect(tabs).toHaveCount(6);
    await expect(page.locator("html")).toHaveAttribute("data-font-size", "large");
    await expect(page.locator(".sx-section")).toHaveCSS("animation-name", "none");
    await expect(overview).toHaveAttribute("aria-selected", "true");
    await page.evaluate(() => document.fonts.ready);
    await expectFit(page.locator(".sx-topbar button:visible, .sx-topbar a:visible, .sx-switcher [role=tab]"));
    await expect(page.locator(".sx-main .sx-learning")).toHaveCount(1);
    await expect(page.locator("#sx-progress-title")).toBeVisible();
    await expect(page.locator(".sx-stage-slot")).toBeVisible();
    await expect(page.locator(".sx-stats, .sx-card-tools, .sx-layout-bar")).toHaveCount(0);
    const topbar = await page.locator(".sx-topbar").boundingBox();
    const level = await page.locator('.sx-identity [data-kind="level"]').boundingBox();
    const actions = await page.locator(".sx-topbar-actions").boundingBox();
    expect(Math.abs(level.x + level.width / 2 - topbar.x - topbar.width / 2)).toBeLessThan(1);
    expect(actions.y).toBeGreaterThan(level.y + level.height);
    await overview.press("ArrowRight");
    await expect(collection).toBeFocused();
    await expect(page).toHaveURL(/#sbirka$/);
    await expect(page.locator("#sx-panel")).toHaveAttribute("aria-labelledby", "sx-tab-collection");
    await expect(page.locator(".sx-main")).toBeHidden();
    await collection.press("Home");
    await expect(overview).toBeFocused();
    await expect(page.locator(".sx-main")).toBeVisible();

    const edit = page.locator(".sx-edit-look");
    await edit.press("Enter");
    const drawer = page.locator("[data-sx-drawer-open=true]");
    await expect(drawer).toBeVisible();
    await expect(edit).toHaveAttribute("aria-expanded", "true");
    const picker = drawer.locator(".wd-picker");
    if (await picker.isVisible()) {
      await expect(picker).toBeFocused();
      await picker.selectOption("transform");
    } else {
      await expect(drawer.locator("#wd-tab-avatars")).toBeFocused();
      await page.keyboard.press("End");
      await expect(drawer.locator("#wd-tab-transform")).toBeFocused();
    }
    await expect(drawer.getByRole("radiogroup")).toBeVisible();
    await expectFit(drawer.locator(".wd-picker:visible, .wd-tab:visible, .wd-close, .wd-reset, .wd-save"));
    for (const key of [".wd-close", ".wd-save"]) {
      await expect(drawer.locator(key)).toBeInViewport({ ratio: 1 });
    }
    const option = drawer.locator('input[value="spiral"]');
    await option.check();
    await expect(drawer.locator(".wd-save")).toBeEnabled();
    await option.press("Escape");
    const prompt = page.locator(".wd-confirm");
    await expect(prompt).toBeVisible();
    await expectFit(prompt.getByRole("button"));
    await page.keyboard.press("Escape");
    await expect(prompt).toHaveCount(0);
    await expect(option).toBeFocused();
    await expect(option).toBeChecked();
    await drawer.locator(".wd-reset").click();
    await expect(drawer.locator(".wd-save")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(edit).toBeFocused();
    expect(writes).toEqual([]);
    expect(renderErrors).toEqual([]);
  });
}
