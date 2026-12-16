import { expect, test } from "@playwright/test";

const section = (page) => page.getByRole("region", { name: "Slabá místa" });
const retry = (page) => section(page).getByRole("button", { name: "Načíst kurzy znovu" });
const results = {
  loggedIn: true,
  weak: [{ courseId: "test-course", title: "Počítání se zlomky", href: "zakladni/test-course", due: 1, count: 2, best: null }],
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("**/api/opakovani", (route) => route.fulfill({ json: { loggedIn: true, due: 0, questions: [] } }));
});

test("only retries the unavailable course list, not scheduled review", async ({ page }) => {
  let calls = 0;
  let scheduledReads = 0;
  page.on("request", (req) => {
    if (new URL(req.url()).pathname === "/api/opakovani" && !new URL(req.url()).search) scheduledReads++;
  });
  let release;
  const wait = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/opakovani?weak=1", async (route) => {
    if (++calls === 1) return route.fulfill({ status: 503, json: { error: "unavailable" } });
    await wait;
    return route.fulfill({ json: results });
  });
  await page.goto("/cs/opakovani");

  const error = section(page).getByRole("status");
  await expect(error).toHaveText("Kurzy k procvičení se nepodařilo načíst.");
  const scheduled = page.getByRole("heading", { name: "Dnes nemáš co opakovat" });
  await expect(scheduled).toBeVisible();
  await retry(page).press("Enter");
  await expect(retry(page)).toBeFocused();
  await expect(retry(page)).toHaveAttribute("aria-disabled", "true");
  await retry(page).press("Enter");
  release();

  await expect(section(page).getByRole("heading")).toBeFocused();
  await expect(section(page).getByRole("link", { name: "Procvičit" })).toHaveAttribute("href", "/cs/opakovani?kurz=test-course");
  await expect(scheduled).toBeVisible();
  expect(calls).toBe(2);
  expect(scheduledReads).toBe(1);
});

test("an invalid list is not an empty list; a guest remains hidden", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/opakovani?weak=1", (route) => {
    calls++;
    return route.fulfill({ json: calls === 1 ? { loggedIn: true, weak: [null] } : { loggedIn: false } });
  });
  await page.goto("/cs/opakovani");
  await expect(retry(page)).toBeVisible();
  await expect(section(page).getByText("Zatím žádná slabá místa. Skvělé!")).toHaveCount(0);
  await retry(page).click();
  await expect(section(page)).toHaveCount(0);
});

test("a guest is not shown a course error if its request fails", async ({ page }) => {
  await page.route("**/api/opakovani", (route) => route.fulfill({ json: { loggedIn: false } }));
  await page.route("**/api/opakovani?weak=1", (route) => route.fulfill({ status: 503, json: { error: "unavailable" } }));
  await page.goto("/cs/opakovani");
  await expect(page.getByRole("link", { name: "Přihlásit se", exact: true }).last()).toBeVisible();
  await expect(section(page)).toHaveCount(0);
});
