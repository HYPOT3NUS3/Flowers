"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Starts the scroll motion once the browser is idle, and only on pages that use it, so the animation
 * code never holds up the first screen. With reduced motion it is not even downloaded.
 */
export function ScrollReveals() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!document.querySelector("[data-reveal], [data-parallax], .home-hero")) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const start = () => {
      import("./scroll-motion")
        .then(({ startScrollMotion }) => {
          if (!cancelled) stop = startScrollMotion();
        })
        // Without the animation code everything simply shows.
        .catch(() => {});
    };
    // Safari has no requestIdleCallback.
    const idle = typeof window.requestIdleCallback === "function";
    const handle = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 300);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop?.();
    };
  }, [pathname]);

  return null;
}
