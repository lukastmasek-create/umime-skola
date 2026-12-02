import { expect, test } from "@playwright/test";

const returnTo = "&next=%2Ffr%2Ftymy";
const urlFor = (path, role) => `/fr/${path}?role=${role}${returnTo}`;
const exact = (path) => (url) => url.pathname + url.search === path;
const option = (page, name) => page.getByRole("radio", { name, exact: true });
const footer = (page) => page.locator(".harbor-switch a");

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.route("https://challenges.cloudflare.com/**", route => route.abort());
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: { loggedIn: false } }));
});

test("Tab enters the selected role; arrows wrap and carry the choice through both footers", async ({ page }) => {
  await page.goto(urlFor("registrace", "teacher"));
  const teacher = option(page, "Enseignant");
  const parent = option(page, "Parent");
  const student = option(page, "Élève");
  await expect(teacher).toBeChecked();
  await expect(page.getByRole("radiogroup").locator('button[tabindex="0"]')).toHaveCount(1);
  await teacher.press("ArrowRight");
  await expect(parent).toBeChecked();
  await expect(parent).toBeFocused();
  await parent.press("ArrowDown");
  await expect(student).toBeChecked();
  await expect(student).toBeFocused();
  await student.press("ArrowUp");
  await expect(parent).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radiogroup").locator(":focus")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(parent).toBeFocused();
  await expect(footer(page)).toHaveAttribute("href", urlFor("prihlaseni", "parent"));
  await footer(page).press("Enter");
  await expect(page).toHaveURL(exact(urlFor("prihlaseni", "parent")));
  await expect(parent).toBeChecked();
  await parent.press("ArrowRight");
  await expect(student).toBeChecked();
  await footer(page).press("Enter");
  await expect(page).toHaveURL(exact(urlFor("registrace", "student")));
  await expect(student).toBeChecked();
});

test("a new-tab footer switch keeps a manually chosen Parent role", async ({ page, context }) => {
  await page.goto(urlFor("registrace", "teacher"));
  await option(page, "Parent").click();
  const tabPromise = context.waitForEvent("page");
  await footer(page).click({ modifiers: ["ControlOrMeta"] });
  const tab = await tabPromise;
  try {
    await expect(tab).toHaveURL(exact(urlFor("prihlaseni", "parent")));
    await expect(option(tab, "Parent")).toBeChecked();
    await expect(page).toHaveURL(exact(urlFor("registrace", "teacher")));
  } finally { await tab.close(); }
});

test("the header also carries the choice and return destination", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(urlFor("prihlaseni", "teacher"));
  await option(page, "Parent").click();
  await page.locator('header a[href$="/registrace"]').first().press("Enter");
  await expect(page).toHaveURL(exact(urlFor("registrace", "parent")));
  await expect(option(page, "Parent")).toBeChecked();
});

test("automatic sign-in failure keeps the choice made before registration", async ({ page }) => {
  await page.route("**/api/registrace", route => route.fulfill({ json: { ok: true } }));
  let attempted = false;
  await page.route(url => url.pathname === "/api/auth/callback/credentials", route => {
    attempted = true;
    return route.fulfill({ json: { url: new URL("/fr/prihlaseni?error=CredentialsSignin", route.request().url()).href } });
  });
  await page.goto(urlFor("registrace", "teacher"));
  await option(page, "Parent").click();
  const form = page.getByRole("main").locator("form").first();
  await form.locator('input[name="name"]').fill("Parent de test");
  await form.locator('input[type="email"]').fill("role-parent@example.test");
  await form.locator('input[type="password"]').fill("Local-fixture-parent-123");
  await form.getByRole("button", { name: /créer|inscri/i }).click();
  await expect(page).toHaveURL(exact(urlFor("prihlaseni", "parent")));
  expect(attempted).toBe(true);
  await expect(option(page, "Parent")).toBeChecked();
});

test("an untouched default role does not become an explicit role parameter", async ({ page }) => {
  await page.goto("/fr/registrace?role=unknown&next=https%3A%2F%2Fexample.test%2Foutside");
  await expect(option(page, "Élève")).toBeChecked();
  await expect(footer(page)).toHaveAttribute("href", "/fr/prihlaseni");
  await page.locator('header a[href$="/prihlaseni"]').first().press("Enter");
  await expect(page).toHaveURL(exact("/fr/prihlaseni"));
  await expect(option(page, "Élève")).toBeChecked();
});
