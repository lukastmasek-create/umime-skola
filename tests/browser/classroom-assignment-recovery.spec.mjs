import { expect, test } from "@playwright/test";

const path = "/cs/tymy/fixture-team/zadani/fixture-assignment";
const assignment = "**/api/tymy/fixture-team/zadani/fixture-assignment";
const team = "**/api/tymy/fixture-team";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("motion", "off");
  });
});

test("sign-in retains the exact shared assignment and only the supported Play query", async ({ page }) => {
  for (const route of [assignment, team]) {
    await page.route(route, r => r.fulfill({ status: 401, json: { error: "login-required" } }));
  }
  await page.goto(`${path}?hrat=1&next=https%3A%2F%2Fexample.test`);
  const login = page.getByRole("link", { name: "Přihlásit se", exact: true }).and(page.locator('a[href^="/cs/prihlaseni?next="]'));
  await expect(login).toBeVisible();
  expect(await login.getAttribute("href")).toBe(`/cs/prihlaseni?next=${encodeURIComponent(path + "?hrat=1")}`);
  await login.press("Enter");
  await expect(page).toHaveURL(url => url.pathname === "/cs/prihlaseni" && url.searchParams.get("next") === path + "?hrat=1");
});

test("temporary read failure can be retried without leaving or sending answers", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  let loads = 0;
  let writes = 0;
  await page.route(team, r => r.fulfill({ json: { name: "Fixture class", userId: "fixture-user" } }));
  await page.route(assignment, r => {
    if (r.request().method() !== "GET") writes++;
    return ++loads === 1
      ? r.fulfill({ status: 503, json: { error: "unavailable" } })
      : r.fulfill({ json: { role: "STUDENT", assignment: { id: "fixture-assignment", title: "Obvod čtverce", description: "", maxAttempts: 2, passPercent: 70, dueAt: null }, questions: [], attempts: [], left: 2, best: 0, feedback: "" } });
  });
  await page.goto(path);
  const retry = page.getByRole("button", { name: "Zkusit znovu" });
  await expect(retry).toBeVisible();
  await retry.press("Enter");
  await expect(page.getByRole("heading", { name: "Obvod čtverce" })).toBeVisible();
  await expect(page.locator("a.edx-back")).toBeFocused();
  expect(loads).toBe(2);
  expect(writes).toBe(0);
});

test("a missing or restricted assignment does not offer a futile retry", async ({ page }) => {
  await page.route(team, r => r.fulfill({ json: { name: "Fixture class", userId: "fixture-user" } }));
  await page.route(assignment, r => r.fulfill({ status: 404, json: { error: "assignment-not-found" } }));
  await page.goto(path);
  await expect(page.getByText("Nenalezeno.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zkusit znovu" })).toHaveCount(0);
  await expect(page.locator("a.edx-back")).toHaveAttribute("href", "/cs/tymy/fixture-team");
});
