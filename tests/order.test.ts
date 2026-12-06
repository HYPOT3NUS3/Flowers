import assert from "node:assert/strict";
import { test } from "node:test";
import { CartItem, mergeSavedItems, readSavedItems, refreshItems, useCart } from "@/components/cart/cart-store";
import { products } from "@/content/products/products";
import { isBespokeProduct } from "@/content/products/types";
import { bagCatalogue } from "@/lib/cart/catalogue";
import { checkoutRequestSchema, priceOrder } from "@/lib/checkout/price-order";
import { jsonLd } from "@/lib/seo/json-ld";
import { CheckoutInput, enquirySchema, limits, validateCheckout } from "@/lib/validation/schemas";

const valid: CheckoutInput = {
  customerName: "Test Customer",
  customerEmail: "",
  customerPhone: "+39 000 000 0000",
  recipientName: "Test Recipient",
  recipientPhone: "0000000",
  street: "Via Prova 1",
  town: "como",
  deliveryDate: "2030-01-10",
  deliveryTimeSlot: "any",
  terms: true
};
const invalid = (change: Partial<CheckoutInput>) => {
  const result = validateCheckout({ ...valid, ...change });
  return "invalid" in result ? result.invalid : [];
};

test("a complete order request passes", () => {
  assert.ok("data" in validateCheckout(valid));
});

test("all missing fields are reported together", () => {
  const empty = invalid({ customerName: "", customerPhone: "", recipientName: "", recipientPhone: "", street: "", town: "", deliveryDate: "", deliveryTimeSlot: "", terms: undefined });
  assert.deepEqual([...empty].sort(), ["customerName", "customerPhone", "deliveryDate", "deliveryTimeSlot", "recipientName", "recipientPhone", "street", "terms", "town"]);
});

test("fields that depend on another answer", () => {
  assert.deepEqual(invalid({ selfRecipient: true, recipientName: "", recipientPhone: "" }), []);
  assert.deepEqual(invalid({ town: "other" }), ["otherTown"]);
  assert.deepEqual(invalid({ town: "other", otherTown: "Lecco" }), []);
  assert.deepEqual(invalid({ town: "Комо" }), ["town"]);
});

test("phones, dates and long texts", () => {
  assert.deepEqual(invalid({ customerPhone: "call me" }), ["customerPhone"]);
  assert.deepEqual(invalid({ deliveryDate: "2030-02-31" }), ["deliveryDate"]);
  assert.deepEqual(invalid({ cardMessage: "x".repeat(limits.card + 1) }), ["cardMessage"]);
  const enquiry = { name: "Test", phone: "0000000", message: "Hello" };
  assert.ok(enquirySchema.safeParse(enquiry).success);
  assert.equal(enquirySchema.safeParse({ ...enquiry, date: "2020-01-01" }).success, false);
  assert.equal(enquirySchema.safeParse({ ...enquiry, date: "2030-02-31" }).success, false);
});

test("an old bag becomes one line per arrangement", () => {
  const line = (id: string, quantity: number) => ({ id, slug: "pink-cloud", title: "Pink Cloud", price: 145, image: "/x.jpg", quantity, deliveryDate: "2026-01-01" }) as CartItem;
  const merged = mergeSavedItems([line("p-002", 2), line("p-002-2026-01-01-any", 19)]);
  assert.deepEqual(merged, [{ id: "pink-cloud", slug: "pink-cloud", title: "Pink Cloud", price: 145, image: "/x.jpg", quantity: 20 }]);
});

test("a saved bag takes today's price and name, and drops what cannot be bought", () => {
  const catalogue = bagCatalogue("it");
  const bespoke = products.find(isBespokeProduct)!;
  const item = (slug: string, price: number) => ({ id: slug, slug, title: slug, price, image: "/old.jpg", quantity: 2 });
  const { items, notice } = refreshItems([item("pink-cloud", 1), item(bespoke.slug, 10), item("gone", 10)], catalogue);
  assert.equal(items.length, 1);
  assert.equal(items[0].price, products.find((product) => product.slug === "pink-cloud")!.exactPrice);
  assert.equal(items[0].title, "Nuvola rosa");
  assert.equal(items[0].quantity, 2);
  assert.deepEqual(notice, { removed: [bespoke.slug, "gone"], repriced: ["Nuvola rosa"] });
  assert.equal(refreshItems(items, catalogue).notice, null);
});

test("the server prices from the catalogue and checks the hour", () => {
  const now = new Date("2026-12-06T14:00:00+01:00");
  const request = (timeSlot: string, date = "2026-12-07") =>
    checkoutRequestSchema.parse({ locale: "en", items: [{ slug: "pink-cloud", quantity: 2, price: 1 }], delivery: { town: "como", postalCode: "22100", date, timeSlot } });
  const fine = priceOrder(request("15:00-18:00"), now);
  assert.ok(fine.ok && fine.order.subtotalCents === 2 * 100 * products.find((product) => product.slug === "pink-cloud")!.exactPrice);
  assert.deepEqual(priceOrder(request("10:00-12:00"), now), { ok: false, failure: { code: "time_too_early" } });
  const early = priceOrder(request("any", "2026-12-06"), now);
  assert.ok(!early.ok && early.failure.code === "date_too_early");
  assert.equal(checkoutRequestSchema.safeParse({ locale: "en", items: [{ slug: "pink-cloud", quantity: 1 }], delivery: { date: "2026-12-07" } }).success, false);
});

test("structured data cannot close its own script tag", () => {
  const output = jsonLd({ name: "</script><b>" });
  assert.equal(output.includes("<"), false);
  assert.deepEqual(JSON.parse(output), { name: "</script><b>" });
});

test("a damaged saved bag opens as whatever is still readable", () => {
  for (const saved of [null, undefined, {}, { items: "x" }, { items: [null, 5, { slug: "a" }] }]) assert.deepEqual(readSavedItems(saved), []);
  const good = { id: "a", slug: "a", title: "A", price: 10, image: "/a.jpg", quantity: 2 };
  assert.deepEqual(readSavedItems({ items: [null, good] }), [good]);
});

test("Undo adds the sent request to what was put in the bag since", () => {
  const line = { id: "a", slug: "a", title: "A", price: 10, image: "/a.jpg", quantity: 2 };
  useCart.setState({ items: [{ ...line, quantity: 1 }] });
  useCart.getState().restoreItems([line]);
  assert.deepEqual(useCart.getState().items, [{ ...line, quantity: 3 }]);
});
