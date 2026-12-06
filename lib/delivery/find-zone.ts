import { deliveryZones } from "@/content/delivery/zones";

export type DeliveryAddress = { town?: string; postalCode?: string };

/** The active zones the town id and the postcode each point to. */
function zonesFor({ town, postalCode }: DeliveryAddress) {
  const townId = town?.trim().toLowerCase();
  const code = postalCode?.trim();
  const active = deliveryZones.filter((zone) => zone.active);
  return {
    townId,
    byTown: townId ? active.find((zone) => zone.towns.some((item) => item.id === townId)) : undefined,
    byPostalCode: code ? active.find((zone) => zone.postalCodes.includes(code)) : undefined
  };
}

/**
 * The zone an address certainly belongs to, or undefined when the studio has to confirm it by hand:
 * a town outside the list, or a town and a postcode that point to different zones.
 */
export function findDeliveryZone(address: DeliveryAddress) {
  const { townId, byTown, byPostalCode } = zonesFor(address);
  // A town we do not know is never priced by its postcode alone.
  if (townId && !byTown) return undefined;
  if (byTown && byPostalCode && byTown !== byPostalCode) return undefined;
  // Free delivery needs the zone's own postcode: a town name alone could hide a faraway address.
  if (byTown?.deliveryFee === 0 && !byPostalCode) return undefined;
  return byTown ?? byPostalCode;
}

/** Notice hours of every zone the address touches: when town and postcode disagree, the longer one is safe. */
export function zoneNoticeHours(address: DeliveryAddress) {
  const { byTown, byPostalCode } = zonesFor(address);
  return [byTown, byPostalCode].flatMap((zone) => (zone ? [zone.minimumLeadTimeHours] : []));
}

/** True when a listed town and a known postcode belong to different zones, so the address needs a check. */
export function isAddressContradictory(address: DeliveryAddress) {
  const { byTown, byPostalCode } = zonesFor(address);
  return Boolean(byTown && byPostalCode && byTown !== byPostalCode);
}
