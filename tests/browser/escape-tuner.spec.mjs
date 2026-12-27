import { expect, test } from "@playwright/test";

const puzzleSentences = [
  "First, the pirates find a map.",
  "Then they sail to an island.",
  "Next, they dig a deep hole.",
  "Finally, they find a big chest.",
];

const locales = {
  cs: {
    start: /Bez časového limitu/, check: "Zkontrolovat", key: "Klíč od truhly",
    rope: "Lano", hook: "Hák", tool: "Lano s hákem", compass: "Kompas",
    meanings: ["meč", "papoušek", "poklad", "ostrov"],
    wrong: "To není správně. Nebezpečí roste!",
    previous: "Předchozí kanál", next: "Další kanál", channel: "Kanál",
  },
  en: {
    start: /No time limit/, check: "Check", key: "Chest key", rope: "Rope", hook: "Hook",
    tool: "Rope with a hook", compass: "Compass",
    meanings: [
      "a weapon with a long blade", "a colourful bird that can copy words",
      "gold and jewels that someone hides", "land with water all around it",
    ],
    wrong: "That's not right. The danger is rising!",
    previous: "Previous channel", next: "Next channel", channel: "Channel",
  },
};

for (const [locale, text] of Object.entries(locales)) {
  test(`${locale}: pirate tuner exposes named keyboard controls and wraps channels`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    if (locale === "en") await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((reducedBySite) => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
      if (reducedBySite) localStorage.setItem("motion", "off");
    }, locale === "cs");
    await page.goto(`/${locale}/unikovky/pirate`);
    await page.getByRole("button", { name: text.start }).click();
    const modal = page.getByRole("dialog");
    const hotspot = (name) => page.getByRole("button", { name, exact: true });
    const item = (name) => page.locator("aside").getByRole("button", { name, exact: true });
    async function check() {
      await modal.getByRole("button", { name: text.check, exact: true }).click();
      await expect(modal).toBeHidden();
    }

    await hotspot("Treasure map").click();
    await expect(modal).toBeVisible();
    const tiles = modal.locator(".escape-mechanism-grid > *");
    for (const cell of [1, 6, 7, 8, 9, 14, 19, 14, 9, 4]) await tiles.nth(cell).click();
    await check();

    await item(text.key).click();
    await hotspot("Treasure chest").click();
    for (const [index, word] of ["sword", "parrot", "treasure", "island"].entries()) {
      await modal.getByRole("button", { name: word, exact: true }).click();
      await modal.getByRole("button", { name: text.meanings[index], exact: true }).click();
    }
    await check();

    await hotspot("Captain's table").click();
    for (const sentence of puzzleSentences) await modal.getByRole("button", { name: sentence, exact: true }).click();
    await check();

    await item(text.rope).click();
    await item(text.hook).click();
    await item(text.tool).click();
    await hotspot("Top of the mast").click();
    await item(text.compass).click();
    const parrot = hotspot("Parrot");
    await parrot.press("Enter");
    await expect(modal).toHaveAttribute("data-device", "tuner");

    const output = modal.locator("output");
    const previous = modal.getByRole("button", { name: text.previous, exact: true });
    const next = modal.getByRole("button", { name: text.next, exact: true });
    await expect(output).toHaveAttribute("aria-live", "polite");
    await expect(output).toContainText(`${text.channel} 01`);
    const status = modal.locator('[role="status"]');
    const checkTuner = modal.getByRole("button", { name: text.check, exact: true });
    await expect(status).toBeEmpty();
    await checkTuner.press("Enter");
    await expect(checkTuner).toBeFocused();
    await expect(status).toHaveText(text.wrong);
    await expect(modal.locator(".escape-voxel-panel")).not.toHaveClass(/outline-4/);
    await expect(status).toHaveText(text.wrong);
    await previous.press("Enter");
    await expect(previous).toBeFocused();
    await expect(output).toContainText(`${text.channel} 04`);
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await page.keyboard.press("Space");
    await expect(output).toContainText(`${text.channel} 01`);
    await next.press("Enter");
    await expect(output).toContainText(`${text.channel} 02`);
    const box = await next.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(parrot).toBeFocused();

    // Complete the cabin through the same buttons a player uses.
    await parrot.press("Enter");
    await next.press("Enter");
    await next.press("Enter");
    await expect(output).toContainText("sailed");
    await check();
    await hotspot("Cabin door").click();
    const wheels = modal.locator(".escape-lock-wheel");
    await expect(wheels).toHaveCount(4);
    for (const [index, presses] of [4, 3, 2, 3].entries()) {
      const button = wheels.nth(index).getByRole("button", { name: index < 3 ? "−" : "+", exact: true });
      for (let count = 0; count < presses; count++) await button.click();
    }
    await check();
    await expect(page.getByRole("button", { name: locale === "cs" ? /Vstoupit do další místnosti/ : /Enter the next room/ })).toBeVisible();
  });
}
