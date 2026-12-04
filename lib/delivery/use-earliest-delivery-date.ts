"use client";

import { useSyncExternalStore } from "react";
import { earliestDeliveryDate } from "@/lib/delivery/earliest-date";

const noSubscription = () => () => {};

/**
 * Earliest delivery day, read on the visitor's device only. On the server it is undefined,
 * so the page never renders a "today" that disagrees with the visitor's clock.
 */
export function useEarliestDeliveryDate(leadTimeHours: number) {
  return useSyncExternalStore(noSubscription, () => earliestDeliveryDate(leadTimeHours), () => undefined);
}
