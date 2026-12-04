import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/page-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The bag, the order request and the API are not pages for search results.
      disallow: ["/api/", "/*/cart", "/*/checkout", "/*/order-success"]
    },
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
