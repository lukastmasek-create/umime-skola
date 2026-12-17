import { test, expect } from "@playwright/test";

test("the homepage registration note is only shown to signed-out visitors", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  let account = { loggedIn: false };
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: account }));
  await page.goto("/cs");
  const note = page.locator(".home-hero-note");
  await expect(note).toBeVisible();
  await expect(note.getByRole("link", { name: "Vytvořit účet" })).toHaveAttribute("href", "/cs/registrace");

  account = {
    loggedIn: true, name: "Browser test", avatar: "robot", title: null,
    points: 20, school: null, unlocks: [], level: 1, xp: 20, percent: 10,
    neededForNext: 200, intoLevel: 20,
  };
  await page.reload();
  await expect(page.locator('button[aria-controls="header-account-panel"]')).toBeVisible();
  await expect(note).toHaveCount(0);
});

for (const [locale, width] of [["cs", 320], ["cs", 360], ["cs", 390], ["cs", 1280], ["de", 390]]) {
  test(`homepage actions, art and tabs fit ${locale} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
    await page.goto(`/${locale}`);
    const hero = page.locator(".home-panorama");
    await expect(page.locator(".winter-world canvas")).toBeVisible();
    await expect(hero.locator('.home-forest-edges, img[src*="/home/stickers/"]')).toHaveCount(0);
    const actions = hero.locator(".home-hero-actions").getByRole("link");
    await expect(actions).toHaveCount(2);
    await expect(actions.first()).toHaveAttribute("href", `/${locale}/kurzy`);
    await expect(actions.last()).toHaveAttribute("href", `/${locale}/hrat-spolecne`);
    if (locale === "cs") {
      await expect(actions.first()).toHaveAccessibleName("Začít hrát");
      await expect(actions.last()).toHaveAccessibleName("Připojit se ke hře");
    }
    await expect(hero.locator(`.home-hero-support > a[href="/${locale}/unikovky"]`)).toHaveCount(0);
    const guide = hero.locator(".home-guide-trigger");
    await expect(guide).toBeVisible();
    await expect(hero.locator(".home-hero-note")).toBeVisible();
    await expect(hero.getByRole("heading", { level: 1 })).toHaveCSS("text-align", "center");
    await expect(page.locator(".home-dashboard-entry-link")).toHaveAttribute("href", `/${locale}/prehled`);
    await page.locator("#hrat").scrollIntoViewIfNeeded();
    await page.locator(".home-games").scrollIntoViewIfNeeded();
    if (width <= 390) {
      const tabs = page.getByRole("tab");
      const bounds = await tabs.evaluateAll(items => items.map(item => {
        const { top, width, height } = item.getBoundingClientRect();
        return { top, width, height };
      }));
      expect(bounds).toHaveLength(3);
      expect(new Set(bounds.map(({ top }) => top)).size).toBe(1);
      expect(bounds.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
    }
    const panel = page.getByRole("tabpanel");
    await expect(panel.getByRole("link")).toHaveCount(4);
    const subjects = page.locator(".home-subject-strip");
    await expect(subjects.getByRole("link")).toHaveCount(15);
    await expect(subjects.locator('[href*="predmet=matematika"]')).toHaveAttribute("href", `/${locale}/kurzy/zakladni?predmet=matematika#vyber-kurzu`);
    await subjects.getByRole("link").last().focus();
    await expect(subjects.getByRole("link").last()).toBeInViewport();
    const destinations = new Set();
    for (const key of ["play", "challenge", "together"]) {
      await page.locator(`#home-tab-${key}`).click();
      await expect(page.locator(`#home-tab-${key}`)).toHaveAttribute("aria-selected", "true");
      await expect(panel).toHaveAttribute("id", `home-panel-${key}`);
      const cards = panel.getByRole("link");
      await expect(cards).toHaveCount(4);
      for (const card of await cards.all()) {
        await expect(card).toBeVisible();
        await expect(card.locator(".play-scene-art")).toHaveAttribute("aria-hidden", "true");
        const art = card.locator(".play-scene-art img");
        await expect(art).toHaveAttribute("src", /-panorama\.webp$/);
        await art.scrollIntoViewIfNeeded();
        await art.evaluate(image => image.decode());
        destinations.add(await card.getAttribute("href"));
      }
      const rows = await cards.evaluateAll(links => links.map(link => Math.round(link.getBoundingClientRect().top)));
      expect(rows[0]).toBe(rows[1]);
      expect(rows[2]).toBe(rows[3]);
      expect(rows[2]).toBeGreaterThan(rows[0]);
    }
    expect(destinations.size).toBe(10);
    expect(destinations.has(`/${locale}/unikovky`)).toBe(true);
    // Roving focus and automatic activation work independently of pointer input.
    await page.locator("#home-tab-play").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#home-tab-challenge")).toBeFocused();
    await expect(page.locator("#home-panel-challenge")).toBeVisible();
    await page.keyboard.press("End");
    await expect(page.locator("#home-tab-together")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(page.locator("#home-tab-play")).toBeFocused();
    await expect(page.locator(".home-game-shortcuts a")).toHaveCount(4);
    // Measure real element edges: the shared page clips horizontal overflow.
    await page.locator("html").evaluate(el => { el.style.fontSize = "125%"; });
    const overflow = await page.locator(".home-px a, .home-px button, .play-scene-copy, .home-subject-strip").evaluateAll(elements => elements.filter(el => {
      if (!el.getClientRects().length) return false;
      const rect = el.getBoundingClientRect();
      if (el.matches(".home-subject-strip")) return rect.left < -1 || rect.right > innerWidth + 1;
      if (el.closest(".home-subject-strip")) return el.scrollWidth > el.clientWidth + 2;
      return rect.left < -1 || rect.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2;
    }).map(el => el.textContent));
    expect(overflow).toEqual([]);
    const button = await guide.boundingBox();
    const note = await hero.locator(".home-hero-note").boundingBox();
    const primary = await hero.locator(".home-hero-actions").boundingBox();
    expect(Math.abs(button.x + button.width / 2 - (primary.x + primary.width / 2))).toBeLessThan(1);
    expect(button.y).toBeGreaterThan(primary.y + primary.height);
    expect(note.y).toBeGreaterThan(button.y + button.height);
    const firstDestination = page.locator(".play-scene-card").first();
    await expect(firstDestination).toHaveCSS("transition-property", "none");
    await expect(firstDestination).toHaveCSS("translate", "none");
  });
}

test("the guest lobby fills the desktop width and pairs the game illustrations", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
  await page.goto("/cs");
  await expect(page.locator(".home-hero-note")).toBeVisible();
  await expect(page.locator(".home-dashboard-entry")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".home-lobby-zone")).toHaveCSS("background-image", "none");
  for (const selector of [".home-dashboard-entry", ".home-subject-strip", ".pixel-lobby", ".home-game-shortcuts"]) {
    const box = await page.locator(selector).boundingBox();
    expect(box.width).toBeGreaterThan(1920 * .9);
  }
  const pairs = await page.getByRole("tabpanel").getByRole("link").evaluateAll(cards => cards.map(card => {
    const copy = card.querySelector(".play-scene-copy").getBoundingClientRect();
    const art = card.querySelector(".play-scene-art");
    const mirrored = getComputedStyle(art).transform !== "none";
    const rect = art.getBoundingClientRect();
    const focus = parseFloat(getComputedStyle(art.querySelector("img")).objectPosition) / 100;
    return copy.left + copy.width / 2 < rect.left + rect.width * (mirrored ? 1 - focus : focus);
  }));
  expect(pairs).toEqual([true, false, true, false]);
});

test("subjects move continuously and can be paused and restarted", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const carousel = page.locator(".home-subject-strip");
  await carousel.scrollIntoViewIfNeeded();
  const position = () => carousel.locator(".subject-track").evaluate(el => el.style.transform);
  const pause = carousel.getByRole("button", { name: "Zastavit přehrávání" });
  await expect(pause).toBeVisible();
  const start = await position();
  await expect.poll(position).not.toBe(start);
  await pause.click();
  const play = carousel.getByRole("button", { name: "Spustit přehrávání" });
  await expect(play).toBeVisible();
  const held = await carousel.locator(".subject-track").evaluate(async el => {
    const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve(el.style.transform)));
    await frame();
    return [await frame(), await frame(), await frame()];
  });
  expect(new Set(held).size).toBe(1);
  await play.click();
  await expect.poll(position).not.toBe(held[0]);
});

test("the subjects loop in both directions and follow keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const carousel = page.getByRole("navigation", { name: "Tvoje předměty" });
  const links = carousel.getByRole("link");
  const counter = carousel.locator(".subject-count");
  await carousel.getByRole("button", { name: "Předchozí" }).click();
  await expect(counter).toContainText("15 / 15");
  await expect(links.last()).toBeInViewport({ ratio: 1 });
  await carousel.getByRole("button", { name: "Další" }).click();
  await expect(counter).toContainText("1 / 15");
  await links.first().press("ArrowRight");
  await expect(links.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(links.last()).toBeFocused();
  await expect(links.last()).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Home");
  await expect(links.first()).toBeFocused();
});
