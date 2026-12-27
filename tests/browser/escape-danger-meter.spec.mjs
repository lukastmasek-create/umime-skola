import { expect, test } from "@playwright/test";

const percent = (value) => new Intl.NumberFormat("cs", { style: "percent" }).format(value / 100);

for (const { mode, first, attempts } of [
  { mode: "S časomírou", first: 15, attempts: 7 },
  { mode: "Bez časového limitu", first: 8, attempts: 14 },
]) {
  test(`escape-room danger stays readable in ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto("/cs/unikovky/observatory");
    await page.getByRole("button", { name: new RegExp(mode) }).press("Enter");

    const meter = page.getByRole("meter", { name: "Nebezpečí" });
    const display = page.locator(".escape-room-danger-value");
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
    await expect(meter).toHaveAttribute("aria-valuenow", "0");
    await expect(display).toHaveText(percent(0));

    await page.locator('.escape-voxel-hotspot[aria-label="Stůl s planetami"]').press("Enter");
    const puzzle = page.getByRole("dialog", { name: "Stůl s planetami" });
    // This puzzle is an ordering rack; longest first guarantees an incorrect try.
    for (const item of ["Jupiter · 12 let", "Mars · 687 dní", "Země · 1 rok", "Venuše · 225 dní", "Merkur · 88 dní"]) {
      await puzzle.getByRole("button", { name: item, exact: true }).press("Enter");
    }
    const check = puzzle.getByRole("button", { name: "Zkontrolovat" });
    await check.press("Enter");
    await expect(puzzle.getByRole("status")).toContainText(percent(first));
    await expect(check).toBeFocused();
    await expect(page.locator(".escape-room-danger-meter")).toHaveAttribute("aria-valuenow", String(first));

    for (let attempt = 1; attempt < attempts; attempt++) await check.press("Enter");
    if (mode === "Bez časového limitu") {
      await expect(puzzle.getByRole("status")).toContainText(percent(100));
      await puzzle.getByRole("button", { name: "Zavřít" }).press("Enter");
      await expect(meter).toHaveAttribute("aria-valuenow", "100");
      await expect(meter).toHaveAttribute("aria-valuetext", percent(100));
      await expect(display).toHaveText(percent(100));
    } else {
      await expect(puzzle).not.toBeVisible();
      await expect(page.locator(".game-result .escape-phase-heading")).toHaveText("Nebezpečí přerostlo přes hlavu");
      await expect(page.locator(".game-result .escape-phase-heading")).toBeFocused();
    }
  });
}
