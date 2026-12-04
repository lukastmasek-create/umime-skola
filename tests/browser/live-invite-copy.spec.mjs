import { expect, test } from "@playwright/test";

const pin = "051234";

async function setUp(page, { locale, width, fails }) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(({ pin, fails }) => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem(`live-host-${pin}`, "fixture-host-only");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          if (fails) throw new DOMException("Permission denied", "NotAllowedError");
          window.copiedInvite = text;
        },
      },
    });
  }, { pin, fails });
  await page.route(`**/api/live/rooms/${pin}`, (route) => route.fulfill({
    json: {
      serverNow: Date.now(), pin, title: "Test lobby", mode: "QUIZ", status: "LOBBY", role: "host",
      settings: { seconds: 20, raceTarget: 5, durationMin: 5, lives: 3 },
      total: 10, endsAt: null, question: null, counts: { players: 0, answered: 0 }, leaderboard: [],
    },
  }));
  await page.goto(`/${locale}/hrat-spolecne/${pin}`);
  return new URL(`/${locale}/hrat-spolecne/${pin}`, page.url()).href;
}

test("Czech mobile lobby offers its invite URL if clipboard access is denied", async ({ page }) => {
  const invite = await setUp(page, { locale: "cs", width: 320, fails: true });
  const button = page.getByRole("button", { name: "Zkopírovat odkaz", exact: true });
  await button.focus();
  await page.keyboard.press("Enter");
  const field = page.getByRole("textbox", { name: /Zkopírujte ho ručně/ });
  await expect(field).toHaveValue(invite);
  await expect(field).toHaveAttribute("readonly", "");
  await expect(button).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(field).toBeFocused();
  expect(await field.evaluate((el) => [el.selectionStart, el.selectionEnd])).toEqual([0, invite.length]);
  expect((await field.boundingBox()).width).toBeLessThan(320);
});

test("English host can still copy the public invite without exposing host credentials", async ({ page }) => {
  const invite = await setUp(page, { locale: "en", width: 1280, fails: false });
  await page.getByRole("button", { name: "Copy link", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.copiedInvite)).toBe(invite);
  await expect(page.getByRole("textbox", { name: /Copy it manually/ })).toHaveCount(0);
});
