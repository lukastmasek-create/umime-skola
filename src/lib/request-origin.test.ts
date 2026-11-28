import { test } from "node:test";
import assert from "node:assert/strict";
import { apiMutationError } from "./request-origin.ts";
const req = (path: string, method = "POST", headers: Record<string, string> = {}) => new Request(`https://school.test${path}`, { method, headers });
test("API mutations reject cross-site origins and simple form content types", () => {
  assert.equal(apiMutationError(req("/api/shop", "POST", { origin: "https://evil.test", "content-type": "application/json" }))?.status, 403);
  assert.equal(apiMutationError(req("/api/shop", "POST", { "sec-fetch-site": "cross-site", "content-type": "application/json" }))?.status, 403);
  for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data"]) {
    assert.equal(apiMutationError(req("/api/skola", "POST", { "content-type": type }))?.status, 415);
  }
});
test("same-origin JSON and token-based JSON clients pass without locale redirects", () => {
  assert.equal(apiMutationError(req("/api/shop", "POST", { origin: "https://school.test", "content-type": "application/json; charset=utf-8" })), null);
  assert.equal(apiMutationError(req("/api/live/rooms/123456/control", "POST", { "content-type": "application/json", "x-host-secret": "token" })), null);
  assert.equal(apiMutationError(req("/api/skola", "DELETE", { origin: "https://evil.test" }))?.status, 403);
  assert.equal(apiMutationError(req("/api/skola", "DELETE")), null);
  assert.equal(apiMutationError(req("/api/skola", "GET")), null);
});
test("only Auth.js and CSP reporting bypass JSON protocol checks", () => {
  assert.equal(apiMutationError(req("/api/auth/callback/credentials")), null);
  assert.equal(apiMutationError(req("/api/csp-report")), null);
  assert.equal(apiMutationError(req("/api/auth-other"))?.status, 415);
});

test("origin comparison uses incoming Host, not the internal bind address or forwarded host", () => {
  const headers = { host: "localhost:3100", origin: "http://localhost:3100", "content-type": "application/json" };
  assert.equal(apiMutationError(new Request("http://0.0.0.0:3100/api/shop", { method: "POST", headers })), null);
  assert.equal(apiMutationError(new Request("http://0.0.0.0:3100/api/shop", { method: "POST", headers: { ...headers, origin: "http://evil.test", "x-forwarded-host": "evil.test" } }))?.status, 403);
});
