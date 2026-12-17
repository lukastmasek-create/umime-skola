import { test, expect } from "@playwright/test";

const worlds = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"];
const accountNotes = {
  cs: "K hraní potřebuješ účet.",
  en: "You need an account to play.",
  de: "Zum Spielen brauchst du ein Konto.",
  ru: "Для игры нужна учётная запись.",
  uk: "Для гри потрібен обліковий запис.",
  ja: "プレイにはアカウントが必要です。",
  es: "Necesitas una cuenta para jugar.",
  fr: "Il te faut un compte pour jouer.",
};

test.describe("account requirement before the world links", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

  for (const [locale, text] of Object.entries(accountNotes)) {
    test(`explains the requirement before all five browse links in ${locale} without JS`, async ({ page }) => {
      await page.goto(`/${locale}/stale-hry`);
      const note = page.locator(".atlas-account-note");
      await expect(note.locator("strong")).toHaveText(text);
      const cards = page.locator(".world-atlas a.game-library-card");
      await expect(cards).toHaveCount(worlds.length);
      expect(await cards.evaluateAll(links => links.map(link => link.getAttribute("href"))))
        .toEqual(worlds.map(slug => `/${locale}/stale-hry/${slug}`));
      expect(await note.evaluate(el => Boolean(el.compareDocumentPosition(
        document.querySelector(".world-atlas a.game-library-card")
      ) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    });
  }
});

test("Czech note fits enlarged text and keyboard entry still returns guests to their chosen world", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await page.route("**/api/stale-hry/**", route => route.fulfill({ status: 401, json: { error: "login-required" } }));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/cs/stale-hry");
  const note = page.locator(".atlas-account-note");
  await expect(note).toContainText("Postup se ukládá, takže můžeš příště pokračovat.");
  expect(await note.evaluate(el => el.scrollWidth <= el.clientWidth + 1
    && el.getBoundingClientRect().right <= innerWidth + 1)).toBe(true);
  const target = "/cs/stale-hry/mazlicci";
  const card = page.locator(`a.game-library-card[href="${target}"]`);
  await card.press("Enter");
  await expect(page).toHaveURL(target);
  await expect(page.locator('.game-shell a[href^="/cs/prihlaseni"]'))
    .toHaveAttribute("href", "/cs/prihlaseni?next=" + encodeURIComponent(target));
});
