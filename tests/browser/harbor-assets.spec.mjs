import { test, expect } from "@playwright/test";

const assets = [
  ["harbor-start.webp", "image/webp", "WEBP"],
  ["harbor-end.webp", "image/webp", "WEBP"],
  ["harbor-walk.mp4", "video/mp4", "ftyp"],
  ["harbor-walk-rev.mp4", "video/mp4", "ftyp"],
];

for (const [file, type, signature] of assets) {
  test(`harbor asset ${file} is served without a locale redirect`, async ({ request }) => {
    const response = await request.get(`/auth/${file}`, {
      headers: { "Accept-Language": "fr" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain(type);
    const bytes = await response.body();
    expect(bytes.toString("ascii", type === "image/webp" ? 8 : 4, type === "image/webp" ? 12 : 8)).toBe(signature);
  });
}

test("the sign-in page still redirects to the visitor's language", async ({ request }) => {
  const response = await request.get("/prihlaseni", { headers: { "Accept-Language": "fr" }, maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/fr/prihlaseni");
});
