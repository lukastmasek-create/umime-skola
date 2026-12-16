import { expect, test } from "@playwright/test";

const account = {
  loggedIn: true, name: "Browser test", avatar: "robot", points: 20,
  school: null, level: 1, xp: 20, percent: 10, neededForNext: 200, intoLevel: 20,
};
const snapshot = {
  streak: { current: 3, best: 7, doneToday: true, atRisk: false },
  pet: null, cityCoins: 0, reviewDue: 0, todayXp: 33, weekKey: "2026-11-30",
  quests: [
    { id: "learn", target: 30, bonusXp: 15, progress: 30, done: true, claimed: false },
    { id: "test", target: 1, bonusXp: 10, progress: 1, done: true, claimed: false },
  ],
  weekly: [
    { id: "days", target: 5, bonusXp: 50, progress: 5, done: true, claimed: false },
    { id: "tests", target: 5, bonusXp: 60, progress: 5, done: true, claimed: false },
  ],
  milestones: [], achievements: [],
};

for (const [locale, width, which, id, error] of [
  ["cs", 320, "quests", "quest:learn", "Odměnu se nepodařilo vyzvednout."],
  ["en", 1280, "weekly", "weekly:days:2026-11-30", "Couldn't claim the reward."],
]) {
  test(`focus stays on a ${which === "weekly" ? "weekly" : "daily"} reward if claiming fails`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: account }));
    await page.route("**/api/prehled", route => route.fulfill({ json: { rank: null, pet: null, cards: null, friends: null } }));
    const posts = [];
    let releaseFirst;
    const first = new Promise((resolve) => { releaseFirst = resolve; });
    await page.route("**/api/denni-vyzvy", async route => {
      if (route.request().method() !== "POST") return route.fulfill({ json: snapshot });
      posts.push(route.request().postDataJSON().id);
      if (posts.length === 1) {
        await first;
        return route.fulfill({ status: 503, json: { error: "Fixture claim failure" } });
      }
      return route.fulfill({ json: { ...snapshot, gained: 15, [which]: snapshot[which].map(
        (row, index) => index ? row : { ...row, claimed: true },
      ) } });
    });
    await page.goto(`/${locale}/prehled`);
    const tasks = page.locator(which === "weekly" ? ".dash-tasks--weekly" : ".dash-tasks:not(.dash-tasks--weekly)");
    const button = tasks.locator(".dash-claim").first();
    const other = tasks.locator(".dash-claim").nth(1);
    try {
      await button.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => posts).toEqual([id]);
      await expect(button).toBeDisabled();
      await expect(button).toHaveAttribute("aria-busy", "true");
      await expect(button).toBeFocused({ timeout: 3000 });
      await expect(button).toHaveCSS("outline-width", "2px");
      await page.keyboard.press("Space");
      await expect(other).toBeDisabled();
      await other.press("Enter");
      await button.focus();
      expect(posts).toEqual([id]);
    } finally {
      releaseFirst();
    }
    await expect(tasks.locator("..").getByRole("alert")).toHaveText(error);
    await expect(button).toBeEnabled();
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(tasks.locator(".dash-reward--claimed")).toHaveCount(1);
    expect(posts).toEqual([id, id]);
  });
}
