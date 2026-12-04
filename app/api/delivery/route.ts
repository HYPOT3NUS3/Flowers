import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateDelivery } from "@/lib/delivery/calculate";
import { locales } from "@/lib/localization/config";

// Short plain strings only: anything else is rejected before it reaches the zone lookup.
const deliveryRequestSchema = z.object({
  town: z.string().trim().max(80).optional(),
  postalCode: z.string().trim().regex(/^[0-9]{5}$/).optional(),
  locale: z.enum(locales).optional()
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = deliveryRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { town, postalCode, locale = "en" } = parsed.data;
  return NextResponse.json(calculateDelivery({ town, postalCode, locale }));
}
