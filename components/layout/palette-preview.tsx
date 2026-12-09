"use client";

import { useEffect } from "react";

/* TEMPORARY, for the colour review. Open any page with ?palette=bouquet to preview the new colours
   and ?palette=default to go back. Remove this file and its line in app/[locale]/layout.tsx after approval.
   It runs after the page has loaded, so React cannot wipe the setting. */
export function PalettePreview() {
  useEffect(() => {
    const key = "flowers-palette";
    const fromUrl = new URLSearchParams(window.location.search).get("palette");
    if (fromUrl) sessionStorage.setItem(key, fromUrl);
    const palette = sessionStorage.getItem(key);
    if (palette && palette !== "default") document.documentElement.dataset.palette = palette;
    else delete document.documentElement.dataset.palette;
  }, []);
  return null;
}
