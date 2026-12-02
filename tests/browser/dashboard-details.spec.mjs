import { test, expect } from "@playwright/test";

const account = { loggedIn: true, name: "Testovací hráč", avatar: "fox", title: null, points: 4, school: null, unlocks: [], level: 5, xp: 503, percent: 40, neededForNext: 200, intoLevel: 80 };
const snapshot = {
  streak: { current: 3, best: 7, doneToday: true, atRisk: false },
  pet: null, cityCoins: 0, reviewDue: 0, todayXp: 33, weekKey: "2026-11-30",
  quests: [
    { id: "learn", target: 30, bonusXp: 15, progress: 30, done: true, claimed: false },
    { id: "test", target: 1, bonusXp: 10, progress: 0, done: false, claimed: false },
    { id: "escape", target: 1, bonusXp: 20, progress: 0, done: false, claimed: false },
    { id: "idle", target: 1, bonusXp: 5, progress: 0, done: false, claimed: false },
  ],
  milestones: [], achievements: [],
  weekly: [
    { id: "xp", target: 150, bonusXp: 40, progress: 83, done: false, claimed: false },
    { id: "days", target: 5, bonusXp: 50, progress: 5, done: true, claimed: false },
    { id: "tests", target: 5, bonusXp: 60, progress: 5, done: true, claimed: true },
    { id: "escape", target: 3, bonusXp: 70, progress: 1, done: false, claimed: false },
  ],
};

for (const width of [320, 360, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`signed-in overview details work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/profil?summary=1", r => r.fulfill({ json: account }));
    await page.route("**/api/prehled", r => r.fulfill({ json: {
      rank: 10, pet: null, cards: { unique: 1, total: 16 }, friends: { groups: 0, people: 0 },
      days: Array.from({ length: 14 }, (_, i) => ({ day: `2026-11-${17 + i}`, xp: i === 13 ? 33 : 0 })),
    } }));
    let claimed = false;
    await page.route("**/api/denni-vyzvy", async r => {
      if (r.request().method() === "POST") {
        expect(r.request().postDataJSON().id).toBe("weekly:days:2026-11-30");
        claimed = true;
      }
      await r.fulfill({ json: { ...snapshot, weekly: snapshot.weekly.map(q => q.id === "days" && claimed ? { ...q, claimed: true } : q), gained: claimed ? 50 : 0 } });
    });
    await page.goto("/cs/prehled");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    const links = page.locator(".dash-stat-link");
    await expect(links).toHaveCount(6);
    expect(await links.evaluateAll(es => es.map(el => el.getAttribute("href"))))
      .toEqual(["/cs/profil#prehled", "/cs/profil#prehled", "/cs/profil#ukoly", "/cs/profil#ukoly-uspechy", "/cs/profil#ukoly", "/cs/zebricky"]);
    await links.last().focus();
    await expect(links.last()).toBeFocused();
    const day = page.locator(".dash-chart-select").last();
    await day.click();
    await expect(day).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".dash-activity-sum")).toContainText("33 XP");
    await expect(page.locator(".dash-activity-sum")).toContainText("30. 11. 2026");
    await day.press("Enter");
    await expect(day).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".dash-activity-sum")).toContainText("XP za 7 dní");
    const weekly = page.locator(".dash-tasks--weekly");
    await expect(weekly.locator(".dash-task")).toHaveCount(4);
    await weekly.locator(".dash-claim").click();
    await expect(weekly.locator(".dash-reward--claimed")).toHaveCount(2);
    const widgets = page.locator(".dash-widgets");
    const [dailyPanel, weeklyPanel] = await widgets.locator(".dash-panel").all();
    const [dailyBox, weeklyBox] = await Promise.all([dailyPanel.boundingBox(), weeklyPanel.boundingBox()]);
    if (await widgets.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length === 1)) {
      expect(weeklyBox.y).toBeGreaterThanOrEqual(dailyBox.y + dailyBox.height);
    } else {
      expect(weeklyBox.y).toBeCloseTo(dailyBox.y);
      expect(Math.abs(weeklyBox.height - dailyBox.height)).toBeLessThan(56);
    }

    if (width === 1440) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const surfaces = [
        [page.locator(".dash-card-link").first(), page.locator(".dash-card").first()],
        [weekly.locator("..").locator(".dash-panel-target").first(), weekly.locator("..").first()],
        [links.first(), links.first()],
        [page.locator(".dash-rec").first(), page.locator(".dash-rec").first()],
        [page.locator(".dash-nav-link").last(), page.locator(".dash-nav-link").last()],
        [page.locator(".dash-customize"), page.locator(".dash-customize")],
      ];
      await expect(page.locator(".dash-nav-link").last()).toHaveCSS("border-top-color", "rgb(83, 106, 140)");
      for (const [target, surface] of surfaces) {
        await target.scrollIntoViewIfNeeded();
        const bounds = await surface.boundingBox();
        const idleShadow = await surface.evaluate(el => getComputedStyle(el).boxShadow);
        await target.hover({ position: { x: 16, y: 2 } });
        await expect(surface).toHaveCSS("box-shadow", /inset.*0px (7px 5px|8px 8px) 0px$/);
        await expect(surface).not.toHaveCSS("box-shadow", idleShadow);
        await expect(surface).toHaveCSS("translate", "0px -2px");
        expect(await surface.boundingBox()).toEqual({ ...bounds, y: bounds.y - 2 });
        await page.mouse.down();
        await expect(surface).toHaveCSS("box-shadow", /inset.*0px 2px 3px 0px$/);
        await expect(surface).toHaveCSS("translate", "0px 2px");
        expect(await surface.boundingBox()).toEqual({ ...bounds, y: bounds.y + 2 });
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
      const sidebarLink = page.locator(".dash-nav-link").last();
      const sidebarBounds = await sidebarLink.boundingBox();
      await page.mouse.move(sidebarBounds.x + 16, sidebarBounds.y + sidebarBounds.height - 1);
      await expect(sidebarLink).toHaveCSS("translate", "0px -2px");
      await page.mouse.move(0, 0);

      const cardLink = page.locator(".dash-card-link").first();
      const cardArt = cardLink.locator(".dash-card-art");
      const card = cardLink.locator("..");
      await cardLink.hover();
      await expect(card).toHaveCSS("transition-property", /box-shadow/);
      await expect.poll(() => cardArt.evaluate(el => getComputedStyle(el, "::before").content)).toBe("none");
      await expect(cardArt.locator("img")).toHaveCSS("scale", "none");
      await page.evaluate(() => { document.documentElement.dataset.motion = "off"; });
      await expect(card).toHaveCSS("transition-property", "none");
      await expect(card).toHaveCSS("translate", "none");
      await expect(card).toHaveCSS("box-shadow", /inset.*0px 8px 8px 0px$/);
      await page.evaluate(() => { delete document.documentElement.dataset.motion; });
      await expect(card).toHaveCSS("transition-property", /box-shadow/);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(card).toHaveCSS("transition-property", "none");
      await expect(card).toHaveCSS("translate", "none");
      await expect(card).toHaveCSS("box-shadow", /inset.*0px 8px 8px 0px$/);
      await page.mouse.move(0, 0);
    }

    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const badge = page.locator('.dash-card[data-tone="achievements"] .dash-card-stat');
    await badge.evaluate(el => { el.textContent = "Splněno 123 / 123"; });
    const misaligned = await page.locator(".dash-card--small").evaluateAll(cards => cards.filter(card => {
      const footer = card.querySelector(".dash-card-foot").getBoundingClientRect();
      const badge = card.querySelector(".dash-card-stat").getBoundingClientRect();
      const arrow = card.querySelector(".dash-card-foot > svg").getBoundingClientRect();
      return arrow.left < badge.right || Math.abs(arrow.right - footer.right) > 1 || Math.abs(footer.bottom - arrow.bottom - 6) > 1;
    }).map(card => card.textContent));
    expect(misaligned).toEqual([]);

    const cramped = await widgets.locator(".dash-task").evaluateAll(rows => rows.filter(row => {
      const main = row.querySelector(".dash-task-main").getBoundingClientRect();
      const name = row.querySelector(".dash-task-name").getBoundingClientRect();
      const bar = row.querySelector(".dash-task-bar")?.getBoundingClientRect();
      const reward = row.querySelector(".dash-reward, .dash-claim").getBoundingClientRect();
      return (bar && bar.top < name.bottom + 4)
        || (reward.left < main.right && reward.top < main.bottom)
        || row.scrollWidth > row.clientWidth + 1;
    }).map(row => row.textContent));
    expect(cramped).toEqual([]);
    expect(await page.locator(".dash").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`overview-details-${width}.png`), fullPage: true });

    const activityHeading = page.getByRole("heading", { name: "Aktivita", exact: true });
    await activityHeading.evaluate(el => el.scrollIntoView({ block: "center" }));
    const heading = await activityHeading.boundingBox();
    await page.mouse.click(heading.x + heading.width / 2, heading.y + heading.height / 2);
    await expect(page).toHaveURL(/\/cs\/profil#ukoly$/);
  });
}

for (const width of [390, 1440]) {
  test(`profile section links scroll after loading at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/profil?summary=1", r => r.fulfill({ json: account }));
    await page.route("**/api/profil", async r => {
      await new Promise(resolve => setTimeout(resolve, 400));
      await r.fulfill({ json: account });
    });
    await page.route("**/api/prehled", r => r.fulfill({ json: { rank: 10, pet: null, cards: null, friends: null, days: [] } }));
    await page.route("**/api/denni-vyzvy", r => r.fulfill({ json: snapshot }));
    await page.goto("/cs/prehled");
    await page.getByRole("button", { name: "Odmítnout", exact: true }).click();
    await page.locator(".dash-widgets .dash-panel-target").first().click();
    await expect(page).toHaveURL(/\/profil#ukoly$/);
    await expect(page.locator('#ukoly [role="tab"]').filter({ hasText: "Dnešní úkoly" })).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => page.locator("#ukoly").evaluate(el => Math.round(el.getBoundingClientRect().top))).toBeLessThan(160);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

    await page.goto("/cs/prehled");
    await page.locator(".dash-widgets .dash-panel-target").nth(1).click();
    await expect(page).toHaveURL(/\/profil#ukoly-tydenni$/);
    await expect(page.locator('#ukoly [role="tab"]').filter({ hasText: "Týdenní" })).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => page.locator("#ukoly").evaluate(el => Math.round(el.getBoundingClientRect().top))).toBeLessThan(160);

    await page.goto("/cs/profil#sbirka");
    await expect(page.locator("#sbirka")).toBeFocused();
    await page.evaluate(() => { window.location.hash = "ukoly-uspechy"; });
    await expect(page.locator('#ukoly [role="tab"]').filter({ hasText: "Milníky" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#ukoly")).toBeFocused();
  });
}
