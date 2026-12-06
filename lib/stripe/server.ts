import Stripe from "stripe";

/** Card payment is off unless CARD_PAYMENTS_ENABLED is exactly "true" (test keys only until launch). */
export const cardPaymentsEnabled = () => process.env.CARD_PAYMENTS_ENABLED === "true";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

/** True only when card payment is on and Stripe itself says this checkout session was paid. */
export async function isPaidSession(sessionId: string | undefined) {
  if (!cardPaymentsEnabled() || !sessionId?.startsWith("cs_")) return false;
  const stripe = getStripe();
  if (!stripe) return false;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session.payment_status === "paid";
  } catch {
    return false;
  }
}
