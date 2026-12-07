import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async redirects() {
    return [
      // The EMI calculator used to exist twice (duplicate content). Keep one canonical URL.
      { source: "/tools/utilityTools/emi-calculator", destination: "/tools/calculatorTools/emi-calculator/", permanent: true },
      { source: "/request-tool", destination: "/contact/", permanent: false },
    ];
  },
  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    // Everything runs in the browser, so the policy only needs our own origin plus the few
    // services the tools call (currency rates, URL shortener, map embed).
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' blob: data: https://open.er-api.com https://tinyurl.com",
      "frame-src 'self' https://www.openstreetmap.org",
      "worker-src 'self' blob:",
      "media-src 'self' blob: data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' mailto:",
      "frame-ancestors 'self'",
    ].join("; ");
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()" },
    ];
    if (isProd) {
      headers.push({ key: "Content-Security-Policy", value: csp });
      headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" });
    }
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
