import type { NextConfig } from "next";

// ponytail: 'unsafe-inline' for scripts because Next inlines its bootstrap; switch to nonces if a stricter CSP is required.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.googletagmanager.com https://www.google-analytics.com",
  "font-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: process.cwd() }, // a stray lockfile in the home folder otherwise confuses root detection
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: process.env.NODE_ENV === "production" ? csp : csp.replace("script-src 'self'", "script-src 'self' 'unsafe-eval'") },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ],
    }];
  },
  // Old-site URLs are unknown (the domain did not resolve during the audit). Add real ones here when known.
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.png", permanent: true }, // browsers ask for it even with <link rel=icon>
      { source: "/shop/:path*", destination: "/en/shop/:path*", permanent: true },
      { source: "/product/:slug", destination: "/en/product/:slug", permanent: true },
      { source: "/products", destination: "/en/shop", permanent: true },
      { source: "/about-us", destination: "/en/about", permanent: true },
      { source: "/contact-us", destination: "/en/contact", permanent: true },
      // Buckets renamed to their product names (2026-12-10).
      { source: "/:lang(en|es)/product/orange-5-gallon-bucket", destination: "/:lang/product/tide-5-gallon-bucket", permanent: true },
      { source: "/:lang(en|es)/product/green-5-gallon-bucket", destination: "/:lang/product/gain-5-gallon-bucket", permanent: true },
    ];
  },
};
export default config;
