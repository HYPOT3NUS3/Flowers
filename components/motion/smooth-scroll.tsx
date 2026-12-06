"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

// Smooth wheel scrolling only where there is a mouse or trackpad and motion is welcome. Phones and
// tablets keep native scrolling (it feels right on iPhone) and never download the Lenis code.
const wantedQuery = "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)";

const LenisScroll = dynamic(() => import("./lenis-scroll"), { ssr: false });

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(wantedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function SmoothScroll() {
  const wanted = useSyncExternalStore(subscribe, () => window.matchMedia(wantedQuery).matches, () => false);
  return wanted ? <LenisScroll /> : null;
}
