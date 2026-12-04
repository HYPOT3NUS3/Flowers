import { deliveryZones } from "@/content/delivery/zones";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

/**
 * The active delivery zone for a town and/or postal code, or undefined when it is outside every zone.
 * When town and postcode point to different zones the address is treated as unknown, so a cheap town
 * name can never price a delivery to a far-zone postcode (or the other way round).
 */
export function findDeliveryZone(input: { town?: string; postalCode?: string }) {
  const town = input.town?.trim().toLowerCase();
  const postalCode = input.postalCode?.trim();

  const byTown = town ? deliveryZones.find((item) => item.active && item.towns.includes(town)) : undefined;
  const byPostalCode = postalCode ? deliveryZones.find((item) => item.active && item.postalCodes.includes(postalCode)) : undefined;
  if (byTown && byPostalCode && byTown !== byPostalCode) return undefined;
  // Free delivery needs the zone's own postcode: a town name alone could hide a faraway address.
  if (byTown?.deliveryFee === 0 && !byPostalCode) return undefined;
  return byTown ?? byPostalCode;
}

export function calculateDelivery(input: { town?: string; postalCode?: string; locale?: Locale }) {
  const locale = input.locale || "en";
  const zone = findDeliveryZone(input);

  if (!zone) {
    return {
      available: false,
      message:
        locale === "ru"
          ? "Запросите индивидуальный расчет доставки."
          : locale === "it"
            ? "Richiedi un preventivo di consegna."
            : "Request a delivery quote."
    };
  }

  return {
    available: true,
    zoneName: text(zone.zoneName, locale),
    deliveryFee: zone.deliveryFee,
    minimumLeadTimeHours: zone.minimumLeadTimeHours,
    availableTimeSlots: zone.availableTimeSlots.map((slot) => text(slot, locale)),
    manualQuote: zone.manualQuote ?? false
  };
}
