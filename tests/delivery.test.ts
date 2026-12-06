import assert from "node:assert/strict";
import { test } from "node:test";
import { deliveryTowns } from "@/content/delivery/zones";
import { earliestDeliveryDate, isDeliveryDateAllowed, isRealIsoDate, isSlotAllowed, studioToday } from "@/lib/delivery/earliest-date";
import { findDeliveryZone, isAddressContradictory } from "@/lib/delivery/find-zone";
import { orderLeadHours } from "@/lib/delivery/lead-time";

// 6 December 2026 is winter time: Lake Como is one hour ahead of UTC.
const at = (time: string) => new Date(`2026-12-06T${time}:00+01:00`);

test("24 hours of notice is counted in hours, not calendar days", () => {
  const now = at("14:00");
  assert.equal(earliestDeliveryDate(24, now), "2026-12-07");
  assert.equal(isSlotAllowed("2026-12-07", "10:00-12:00", 24, now), false);
  assert.equal(isSlotAllowed("2026-12-07", "12:00-15:00", 24, now), false);
  assert.equal(isSlotAllowed("2026-12-07", "15:00-18:00", 24, now), true);
  assert.equal(isSlotAllowed("2026-12-07", "any", 24, now), true);
  assert.equal(isSlotAllowed("2026-12-08", "10:00-12:00", 24, now), true);
});

test("an order ready after the last window opens goes out the next day", () => {
  assert.equal(earliestDeliveryDate(24, at("15:00")), "2026-12-07");
  assert.equal(earliestDeliveryDate(24, at("15:01")), "2026-12-08");
  assert.equal(isSlotAllowed("2026-12-07", "any", 24, at("23:30")), false);
});

test("days follow the Lake Como clock, in winter and summer", () => {
  assert.equal(studioToday(new Date("2026-12-06T23:30:00Z")), "2026-12-07");
  assert.equal(studioToday(new Date("2026-07-06T22:30:00Z")), "2026-07-07");
  // The clocks go forward on 28 March 2027: 24 real hours after 14:30 is 15:30, past the last start.
  assert.equal(earliestDeliveryDate(24, new Date("2027-03-27T14:30:00+01:00")), "2027-03-29");
});

test("impossible, past and mistyped dates are refused", () => {
  const now = at("09:00");
  assert.equal(isRealIsoDate("2026-02-31"), false);
  assert.equal(isRealIsoDate("06.12.2026"), false);
  assert.equal(isDeliveryDateAllowed("2026-12-05", 24, now), false);
  assert.equal(isDeliveryDateAllowed("2062-12-10", 24, now), false);
  assert.equal(isSlotAllowed("2026-12-20", "made-up", 24, now), false);
});

test("town and postcode must agree before an address gets a zone", () => {
  assert.equal(findDeliveryZone({ town: "como", postalCode: "22100" })?.zoneName.en, "Como centre");
  assert.equal(findDeliveryZone({ town: "cernobbio" })?.zoneName.en, "Lake Como nearby towns");
  // Free delivery is never given on the town name alone, nor to an unknown town with Como's postcode.
  assert.equal(findDeliveryZone({ town: "como" }), undefined);
  assert.equal(findDeliveryZone({ town: "other", postalCode: "22100" }), undefined);
  assert.equal(findDeliveryZone({ town: "bellagio", postalCode: "22100" }), undefined);
  assert.equal(isAddressContradictory({ town: "bellagio", postalCode: "22100" }), true);
  assert.equal(isAddressContradictory({ town: "como", postalCode: "22100" }), false);
});

test("the longest notice wins", () => {
  assert.equal(orderLeadHours([24, 48]), 48);
  assert.equal(orderLeadHours([24], { town: "bellagio" }), 72);
  assert.equal(orderLeadHours([24], { town: "bellagio", postalCode: "22100" }), 72);
  assert.equal(orderLeadHours([], { town: "other" }), 24);
});

test("every town has its own id and a name in three languages", () => {
  assert.equal(new Set(deliveryTowns.map((town) => town.id)).size, deliveryTowns.length);
  for (const town of deliveryTowns) assert.ok(town.label.ru && town.label.en && town.label.it, town.id);
});
