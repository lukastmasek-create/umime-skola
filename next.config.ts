import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// Bezpečnostní hlavičky pro všechny stránky a API. V produkci se stránka nikde nevkládá do iframe
// a nepoužívá kameru, mikrofon ani polohu, proto lze vše zakázat.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  ...(isProd ? [{ key: "X-Frame-Options", value: "DENY" }] : []),
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // Omezuje vložení do cizích stránek, <base> a přesměrování formulářů. Plné script-src se
  // zatím nenastavuje: stránka používá inline skripty (theme-init, Next), které by se zablokovaly.
  {
    key: "Content-Security-Policy",
    value: isProd
      ? "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"
      : "base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  ...(isProd ? [{
    key: "Content-Security-Policy-Report-Only",
    value: "script-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; report-uri /api/csp-report",
  }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["*.e2b.app"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
