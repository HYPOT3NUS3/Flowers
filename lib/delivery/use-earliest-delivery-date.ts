"use client";

import { useSyncExternalStore } from "react";
import { earliestDeliveryDate, studioToday } from "@/lib/delivery/earliest-date";

// Re-read when the visitor comes back to the tab, so a page left open overnight moves on a day.
const subscribeToReturn = (onChange: () => void) => {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
};

/**
 * Earliest delivery day, read on the visitor's device only. On the server it is undefined,
 * so the page never renders a "today" that disagrees with the visitor's clock.
 */
export function useEarliestDeliveryDate(leadTimeHours: number) {
  return useSyncExternalStore(subscribeToReturn, () => earliestDeliveryDate(leadTimeHours), () => undefined);
}

/** Today on Lake Como, read on the visitor's device only (see above). */
export function useStudioToday() {
  return useSyncExternalStore(subscribeToReturn, () => studioToday(), () => undefined);
}
