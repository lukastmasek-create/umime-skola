import { test, expect } from "@playwright/test";

const account = { loggedIn: true, name: "Testovací hráč", avatar: "fox", title: null, points: 4, school: null, unlocks: [], level: 5, xp: 503, percent: 40, neededForNext: 200, intoLevel: 80 };
const snapshot = {
  streak: { current: 3, best: 7, doneToday: true, atRisk: false },
  pet: null, cityCoins: 0, reviewDue: 0, todayXp: 33, weekKey: "2026-11-30",
  quests: [], milestones: [], achievements: [],
  weekly: [
    { id: "xp", target: 150, bonusXp: 40, progress: 83, done: false, claimed: false },
    { id: "days", target: 5, bonusXp: 50, progress: 5, done: true, claimed: false },
    { id: "tests", target: 5, bonusXp: 60, progress: 5, done: true, claimed: true },
    { id: "escape", target: 3, bonusXp: 70, progress: 1, done: false, claimed: false },
  ],
};

for (const width of [390, 1440]) {
  test(`signed-in overview details work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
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
      .toEqual(["/cs/profil#prehled", "/cs/profil#prehled", "/cs/profil#ukoly", "/cs/profil#ukoly", "/cs/profil#ukoly", "/cs/zebricky"]);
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
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const cramped = await weekly.locator(".dash-task").evaluateAll(es => es.filter(el => {
      const name = el.querySelector(".dash-task-name").getBoundingClientRect();
      const bar = el.querySelector(".dash-task-bar").getBoundingClientRect();
      const reward = el.querySelector(".dash-reward, .dash-claim").getBoundingClientRect();
      return bar.top < name.bottom + 5 || reward.top < bar.bottom + 5 || el.scrollWidth > el.clientWidth + 1;
    }).map(el => el.textContent));
    expect(cramped).toEqual([]);
    expect(await page.locator(".dash").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`overview-details-${width}.png`), fullPage: true });
  });
}
