# Site photos: how to replace them

Photos live in this folder. The large ones are listed in `content/photos.ts` (file name, size,
focal point, alt text in ru/en/it). Product photos are picked up by file name.

If an old photo still shows, the dev server is serving a cached resized copy. Stop it, delete
`.next/cache/images`, and start again.

| File | Where it shows |
|---|---|
| `hero-lake-como-gate.jpg` | Home, first screen |
| `premium-collection-basket.jpg` | Tile: Premium collections; top of the Services page |
| `events-workshop-florist.jpg` | Tile: Events and workshops |
| `wedding-floristry-villa-couple.jpg` | Tile: Wedding floristry; top of Weddings page |
| `marriage-proposal-boat-peonies.jpg` | Tile: Marriage proposal; top of Proposals page |
| `studio-florist-carnation.jpg` | Home, studio section beside the philosophy |
| `lake-como-boat-villa.jpg` | Home, drifting photo in the Weddings block |
| `products/<slug>.jpg` | Product card and product page (temporary images) |

Not used any more, kept on purpose: `hero.jpg`, `weddings.jpg`, `service-bouquets.jpg`,
`service-collections.jpg`, `service-events.jpg`, `service-proposals.jpg`, `studio.jpg`.

Remove metadata (including GPS location) from a photo before adding it here.
When you replace a Commons product photo, also delete its name from the "Photos:" credit line in
`components/layout/footer.tsx`.

Tips for photos that look professional: daylight from a window, no flash, the same
background and light for all product shots, flowers filling most of the frame.
