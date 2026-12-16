import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, userId: "fixture-pupil", name: "Testovací žák", avatar: "fox", title: null,
  points: 270, school: null, level: 4, xp: 340, percent: 40, neededForNext: 200, intoLevel: 80,
};
const snapshot = {
  streak: { current: 3, best: 7, doneToday: true, atRisk: false },
  pet: null, reviewDue: 0, todayXp: 30, weekKey: "2026-12-14",
  quests: [{ id: "learn", target: 10, bonusXp: 10, progress: 10, done: true, claimed: false }],
  weekly: [], achievements: [],
};
const details = {
  rank: 20, pet: { owned: 0, species: "" }, cards: null, friends: null,
  days: Array.from({ length: 14 }, (_, i) => ({ day: `2026-12-${i + 1 < 10 ? "0" : ""}${i + 1}`, xp: 10 })),
};

for (const [locale, width, which] of [["cs", 320, "tasks"], ["en", 1280, "activity"]]) {
  test(`overview recovers only failed ${which} reads in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: which === "tasks" ? "no-preference" : "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("motion", "off");
    });
    let requests = 0;
    let otherRequests = 0;
    const mutations = [];
    let release;
    const hold = new Promise((resolve) => { release = resolve; });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: account }));
    const endpoints = [["**/api/denni-vyzvy", "tasks", snapshot], ["**/api/prehled", "activity", details]];
    for (const [pattern, name, json] of endpoints) {
      await page.route(pattern, async (route) => {
        if (route.request().method() !== "GET") mutations.push(route.request().method());
        if (name !== which) {
          otherRequests++;
          return route.fulfill({ json });
        }
        requests++;
        if (requests === 1) return route.fulfill({ status: 503, json: { error: "fixture" } });
        await hold;
        return route.fulfill({ json });
      });
    }
    await page.goto(`/${locale}/prehled`);
    const button = page.locator(".dash-read-retry button");
    await expect(button).toHaveCount(1);
    const working = page.locator(which === "tasks" ? ".dash-chart-select" : ".dash-claim").first();
    await expect(working).toBeVisible();
    await button.focus();
    await page.keyboard.press("Enter");
    try {
      await expect(button).toHaveAttribute("aria-disabled", "true");
      await page.keyboard.press("Space");
      await expect(working).toBeVisible();
      expect(requests).toEqual(2);
      expect(otherRequests).toEqual(1);
    } finally {
      release();
    }
    await expect(button).toHaveCount(0);
    await expect(page.locator(`#dash-recovered-${which}`)).toBeFocused();
    expect(mutations).toEqual([]);
  });
}
