import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/localization/request.ts");

/** @type {import('next').NextConfig} */
// Basic protection on every response. A full Content-Security-Policy is left for later:
// it needs testing with the inline JSON-LD and Next's own scripts.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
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
