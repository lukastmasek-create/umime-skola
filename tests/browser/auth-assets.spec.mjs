import { test, expect } from "@playwright/test";

for (const scene of ["login", "register"]) {
  const file = `library-${scene}.webp`;
  test(`auth asset ${file} is served without a locale redirect`, async ({ request }) => {
    const response = await request.get(`/auth/${file}`, {
      headers: { "Accept-Language": "fr" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/webp");
    expect((await response.body()).toString("ascii", 8, 12)).toBe("WEBP");
  });
}

test("the sign-in page still redirects to the visitor's language", async ({ request }) => {
  const response = await request.get("/prihlaseni", { headers: { "Accept-Language": "fr" }, maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/fr/prihlaseni");
});
