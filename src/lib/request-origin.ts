export function sameOriginMutation(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  // Next may reconstruct request.url with its bind address (0.0.0.0) rather than
  // the incoming host. Host is browser-controlled, unlike spoofable forwarded headers.
  const url = new URL(request.url);
  const expected = `${url.protocol}//${request.headers.get("host") ?? url.host}`;
  return origin === null || origin === expected;
}

// Shared by the Next proxy for every API mutation, in Node and Workers.
// Auth.js has its own form/CSRF protocol; CSP reports are intentionally cross-origin.
export function apiMutationError(request: Request): { error: string; status: number } | null {
  const path = new URL(request.url).pathname;
  if (path === "/api/csp-report" || path === "/api/auth" || path.startsWith("/api/auth/")) return null;
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) return null;
  if (!sameOriginMutation(request)) return { error: "forbidden", status: 403 };
  if (["POST", "PUT", "PATCH"].includes(request.method)) {
    const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (type !== "application/json") return { error: "json-required", status: 415 };
  }
  return null;
}
