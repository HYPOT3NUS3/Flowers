import type { MetadataRoute } from "next";
import { products } from "@/content/products/products";
import { locales } from "@/lib/localization/config";
import { siteUrl } from "@/lib/seo/page-metadata";

/** Every public page in every language, each listing its versions in the other languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/shop", "/services", "/weddings", "/proposals", "/events", "/workshops", "/about", "/delivery", "/contact", "/terms", "/privacy", "/cookies"];
  const paths = [...staticPages, ...products.map((product) => `/product/${product.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((item) => [item, `${siteUrl}/${item}${path}`])),
          "x-default": `${siteUrl}/en${path}`
        }
      },
      priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.6
    }))
  );
}
