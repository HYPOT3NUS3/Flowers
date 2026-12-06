import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/localization/request.ts");

/** @type {import('next').NextConfig} */
// The stricter rule on trial: the browser only reports (in its console) what it would block. Once the
// live site shows no reports, move it into Content-Security-Policy below to enforce it. Inline scripts stay
// allowed because ready-made pages carry Next's own inline scripts.
const strictPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'"
].join("; ");

// Basic protection on every response.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
  { key: "Content-Security-Policy-Report-Only", value: strictPolicy },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }
];

const nextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  // /workshops was a copy of /events: send visitors and search engines there for good.
  async redirects() {
    return [{ source: "/:locale(ru|en|it)/workshops", destination: "/:locale/events", statusCode: 301 }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85]
  }
};

export default withNextIntl(nextConfig);
