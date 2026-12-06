import { deliveryZones } from "@/content/delivery/zones";
import { DeliveryAddress, zoneNoticeHours } from "@/lib/delivery/find-zone";

/** The shortest notice any active delivery zone needs: the best case before an address is known. */
export const SHORTEST_ZONE_LEAD_HOURS = Math.min(
  ...deliveryZones.filter((zone) => zone.active).map((zone) => zone.minimumLeadTimeHours)
);

/**
 * The one rule for how much notice an order needs, used by the product page, the checkout
 * (message and date field) and the server: the longest product preparation time, or the
 * delivery zone's notice time if that is longer. Without a known zone, the shortest zone counts.
 */
export function orderLeadHours(productLeadHours: number[], address?: DeliveryAddress) {
  return Math.max(SHORTEST_ZONE_LEAD_HOURS, ...productLeadHours, ...(address ? zoneNoticeHours(address) : []));
}
