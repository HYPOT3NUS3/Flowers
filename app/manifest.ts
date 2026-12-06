import type { MetadataRoute } from "next";
import { siteSettings } from "@/content/site";

/** Lets "Add to Home Screen" show the studio's name and icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteSettings.brandName,
    short_name: siteSettings.brandName,
    description: siteSettings.announcement.en,
    start_url: "/",
    display: "browser",
    background_color: "#f8f4ec",
    theme_color: "#2b2622",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { src: "/icons/icon-512.png", type: "image/png", sizes: "512x512" }
    ]
  };
}
