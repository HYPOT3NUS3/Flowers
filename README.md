# Flowers Boutique Lake Como

Website of a floral studio on Lake Como, in Russian, English and Italian. Customers choose arrangements, fill in one
short form and send the order as a ready-made WhatsApp message. The studio confirms everything in the chat.
Nothing is charged on the site.

## Run it

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000/ru`. The languages are `/ru`, `/en` and `/it`. Node 22.15 or newer.

## Check it

```bash
pnpm test        # delivery dates, towns, bag, forms, prices
pnpm typecheck
pnpm lint
pnpm build
```

Without pnpm, the same programs are in `node_modules/.bin`. The tests run with
`node --import ./tests/setup.mjs --test tests/*.test.ts`.

## Where things are

| What | File |
|---|---|
| Phone, email, hours, legal details, services | `content/site.ts` |
| Arrangements, prices, notice hours | `content/products/products.ts` |
| Towns, delivery zones, zone notice (**demo values**) | `content/delivery/zones.ts` |
| Delivery time windows | `lib/delivery/time-slots.ts` |
| Large photos | `content/photos.ts`, `public/photos/README.md` |
| The florist's story (hidden until filled in) | `content/about.ts` |
| Client reviews (hidden until filled in) | `content/reviews.ts` |
| Terms, privacy, cookies | `content/legal.ts` |
| Events and workshops | `content/events/events.ts` |

## Rules the code keeps

- One delivery date and time per order, chosen at checkout. Notice is counted in hours on the Lake Como clock:
  the longest of the arrangements' notice and the zone's.
- A town outside the list, or a postcode that does not match the town, is confirmed by hand.
- A saved bag is brought up to date with the catalogue on every visit.

## Card payment

Off. `app/api/checkout/route.ts` answers 404 unless `CARD_PAYMENTS_ENABLED=true`. Test keys only until launch.

## Before launch

Replace the demo delivery zones, fill in the legal details, and have the legal texts checked by an Italian lawyer or
accountant. Pages are built ahead of time and refreshed hourly. The stricter security rule in `next.config.mjs` is
report-only: enforce it once the live site's console shows no reports.
