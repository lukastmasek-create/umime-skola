import { test, expect } from "@playwright/test";

const query = "?role=teacher&next=%2Ffr%2Ftymy";
const register = `/fr/registrace${query}`;
const signIn = `/fr/prihlaseni${query}`;
const exact = (path) => (url) => url.pathname + url.search === path;
const footer = (page) => page.locator(".harbor-switch a");
const selectedTeacher = (page) => page.getByRole("radio", { name: "Enseignant", exact: true });
const headerTo = (page, path) => page.locator(`header a[href$="${path}"]`).first();

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("https://challenges.cloudflare.com/**", route => route.abort());
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
});

test("opening the teacher sign-in link in a new tab preserves the entry", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(register);
  await expect(footer(page)).toHaveAttribute("href", signIn);
  const tabPromise = context.waitForEvent("page");
  await footer(page).click({ modifiers: ["ControlOrMeta"] });
  const tab = await tabPromise;
  await expect(tab).toHaveURL(exact(signIn));
  await expect(selectedTeacher(tab)).toBeChecked();
  await expect(footer(tab)).toHaveAttribute("href", register);
  await expect(page).toHaveURL(exact(register));
  await tab.close();
});

test("the native switch works without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto(register);
    await expect(footer(page)).toHaveAttribute("href", signIn);
    await page.goto(signIn);
    await expect(selectedTeacher(page)).toBeChecked();
    await expect(footer(page)).toHaveAttribute("href", register);
  } finally { await page.close(); }
});

for (const mode of ["device", "site"]) {
  test(`teacher context survives a keyboard round trip with ${mode} reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: mode === "device" ? "reduce" : "no-preference" });
    if (mode === "site") await page.addInitScript(() => localStorage.setItem("motion", "off"));
    await page.goto(register);
    if (mode === "site") await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(selectedTeacher(page)).toBeChecked();
    await footer(page).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(exact(signIn), { timeout: 3000 });
    await expect(selectedTeacher(page)).toBeChecked();
    const header = headerTo(page, "/registrace");
    await header.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(exact(register), { timeout: 3000 });
    await expect(selectedTeacher(page)).toBeChecked();
  });
}

test("the normal-motion switch carries the teacher context", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(register);
  await expect(footer(page)).toHaveAttribute("href", signIn);
  await expect(page.getByRole("main").locator("video")).toHaveCount(0);
  await footer(page).click();
  await expect(page).toHaveURL(exact(signIn), { timeout: 3000 });
  await expect(page.getByRole("main").locator("video")).toHaveCount(0);
  await expect(selectedTeacher(page)).toBeChecked();
});

test("invalid role and off-site return paths are not copied", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/registrace?role=unknown&next=https%3A%2F%2Fexample.test%2Foutside");
  await expect(footer(page)).toHaveAttribute("href", "/fr/prihlaseni");
  await footer(page).click();
  await expect(page).toHaveURL(exact("/fr/prihlaseni"));
  await expect(page.getByRole("radio", { name: "Élève", exact: true })).toBeChecked();
});

test("the registration handoff keeps the teacher context if auto sign-in fails", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/registrace", route => route.fulfill({ json: { ok: true } }));
  let mockedSignIn = false;
  await page.route(url => url.pathname === "/api/auth/callback/credentials", route => {
    mockedSignIn = true;
    return route.fulfill({ json: { url: new URL("/fr/prihlaseni?error=CredentialsSignin", route.request().url()).href } });
  });
  await page.goto(register);
  const form = page.getByRole("main").locator("form").first();
  await form.locator('input[type="email"]').fill("harbor-teacher@example.test");
  await form.locator('input[type="password"]').fill("Harbor-local-fixture-123");
  await form.getByRole("button", { name: /créer|inscri/i }).click();
  await expect(page).toHaveURL(exact(signIn));
  expect(mockedSignIn).toBe(true);
  await expect(selectedTeacher(page)).toBeChecked();
});
