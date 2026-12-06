# Prompt for Claude Code — fix the Flowers Boutique website

Paste everything below the line into a Claude Code session opened in this website's project folder.

---

You are working on the Flowers Boutique website (Next.js, live at https://maksimtik.netlify.app, languages RU / EN / IT). A strict audit of the live site was done on 4 December 2026. Your job is to fix the problems below.

**Priority rule: about 85–90% of visitors use an iPhone.** Judge every change on an iPhone first (393×852, Safari, 3× screen), then check desktop (1280×800) and tablet (768). A fix that looks good on desktop but is worse on iPhone is not acceptable.

## How to work

1. First read the project (routing, components, translation files, global CSS) and map each item below to the files involved. Then show me a short plan before editing anything.
2. Work through the items in priority order (P0 → P1 → P2). Keep commits small, one theme per commit.
3. Every text change must be made in all three languages (RU, EN, IT). Never leave a string untranslated.
4. Some items need information only I have (company name, VAT number, address, business email, payment methods, cancellation terms, custom domain). **Do not invent these.** Put them in one clearly marked config file (for example `site.config.ts` / the existing settings file) and list them for me at the end under "NEEDS YOU". If a value is missing, hide that line on the live site rather than showing a placeholder like `[P.IVA]`.
5. Do not change the photos themselves. You may change where and how often they are used, how they are cropped, and their loading settings.
6. Keep the current visual style (cream background, serif headings, dark buttons). This is a polish and fix job, not a redesign.
7. After each priority group: run the build and lint, then check the pages in a real browser at 393, 768 and 1280 px (Playwright or the built-in browser) and take screenshots as evidence. Also test with "reduce motion" turned on.
8. At the end, give me: what you changed, what you verified (with evidence), what is not verified, and the NEEDS YOU list.

## P0 — must fix (broken, legal or trust problems)

1. **Placeholder text is live on every page.** The footer shows `[Ragione sociale] · P.IVA [P.IVA]` on every page in every language. The Terms and Privacy pages contain `[Ragione sociale]`, `[P.IVA]`, `[Indirizzo della sede]`, `[payment methods]`, `[cancellation terms]`. An Italian business site must show the real company name and VAT number. Move all of these into the config file, render them from there, and hide any line whose value is still empty. Add a build-time check (or a test) that fails if any page output contains `[` + one of these placeholder words.
   - Done when: no square-bracket placeholder appears anywhere on any page in RU/EN/IT.

2. **iPhone zooms into the page when you tap some form fields.** iOS Safari zooms in when a field's font is smaller than 16px. These fields are 14px: the "What would you like?" message box, the "Preferred contact language" dropdown (home, contact, weddings, proposals, services forms), and on checkout the "Preferred time" dropdown and the "Card message" box. Make every `input`, `select` and `textarea` at least 16px on mobile.
   - Done when: computed font-size of every form field is ≥ 16px at 393px width.

3. **Floating elements cover content on iPhone.** On the home page a fixed "VIEW COLLECTIONS" bar sits at the bottom of the screen the whole time, together with the round WhatsApp button and (on first visit) the cookie banner. Together they cover the hero's second button ("A bouquet to your budget"), form fields while the user is filling the form (the budget field and the date error message were hidden behind it), and parts of the footer. On product pages the sticky "€145 / Add to cart" bar stays visible over the footer, and covers the end of the product description on first load. The WhatsApp button overlaps text on many pages (for example the cart subtotal "€3,320", the weddings intro text).
   - Remove the sticky "View collections" bar on the home page entirely (the page already has several "View collections" links).
   - Product page sticky buy bar: show it only while the main "Add to cart" button is scrolled out of view, and hide it once the footer comes into view. Never let it cover the description.
   - Hide the floating WhatsApp button while a form field has focus and while the user is near the footer, and add enough bottom padding to the page so it never covers the last line of a section. Make sure it doesn't collide with the sticky buy bar.
   - All fixed bottom elements must respect `env(safe-area-inset-bottom)`.
   - Done when: at 393×852, scrolling through home, product, cart, checkout, weddings and contact shows no text, field, price or button hidden behind a fixed element.

4. **Cookie banner blocks the first screen.** It covers the bottom of the hero (on iPhone it sits over the main buttons) and on desktop it floats over the product photo. The site says it uses only necessary cookies, so a consent banner is not legally required. Replace it with a small, non-blocking one-line note (or remove it and keep the link to the cookie page in the footer). If kept, it must never overlap the hero buttons and must not stack with the WhatsApp button.

5. **Visitors from most countries land on the Russian site.** `/` redirects by browser language: English → `/en`, Italian → `/it`, but every other language (German, French, Spanish, etc., most Lake Como tourists) is sent to `/ru`. Change the fallback to English (`/en`) and make `x-default` point to the English version. Keep the user's manual language choice (cookie) as the top priority.

6. **No tap-to-call phone link anywhere.** The contact page shows "PHONE +39 351 809 3005" but it is not a link; there is no `tel:` link on the whole site. Make every phone number a `tel:+393518093005` link (keep WhatsApp links as they are). On iPhone, the footer phone number also breaks onto two lines ("+39 351 809 / 3005"); keep it on one line (non-breaking spaces).

7. **Business email on mail.ru.** The only email shown is a personal `@mail.ru` address. For an Italian luxury florist this hurts trust (and some EU spam filters treat it badly). Move the email into the config file so I can change it to a domain email; list it under NEEDS YOU.

## P1 — important iPhone experience problems

8. **Weddings page: the hero looks disabled while it's still on screen.** On iPhone, when you scroll a little, the intro text and the "Discuss your wedding" button fade to about 40% opacity (a scroll-linked fade) while they are still fully visible, so the button looks greyed out and unclickable. Remove this fade (or only fade once the element has fully left the screen). Check proposals and services pages for the same effect.

9. **Home hero on iPhone.** The subtitle "Elegant bouquets and floral arrangements…" sits on top of the stone column in the photo and is hard to read. Re-crop the hero image for mobile (`object-position`) or add a soft gradient behind the text so the text always has strong contrast (WCAG AA, 4.5:1). Both hero buttons must be fully visible above the fold on a 393×852 screen with nothing overlapping them.

10. **Checkout date rules contradict each other.** The checkout says "Earliest possible delivery: 6 December 2026" while its date field and the product page allow 5 December (test date: 4 December). Use one shared function for the earliest delivery date and use it for the message, the product page date field and the checkout date field.

11. **What happens after "Send request on WhatsApp".** The current tab is replaced by wa.me, so the "Thank you" page (`/order-success`) is never shown and the user leaves the site. Open WhatsApp, then show the order-success page in the site with a summary of what was sent and a "Didn't open WhatsApp? Tap here" fallback link. Decide clearly whether the cart is emptied after sending (I suggest: empty it on the success page, with an "Undo" option). Also make sure `/order-success` opened directly (without an order) shows something sensible instead of "Thank you!".

12. **Quantity limits are silent.** Entering 500 silently becomes 20; entering −5 silently becomes 1. Show a short message when the value is changed ("Maximum 20 per order. For larger orders, message us on WhatsApp"). Consider whether quantity even makes sense for one-off arrangements; at least keep the stepper + / − buttons ≥ 44px.

13. **Product page is thin for a €120–€3,000 purchase.** Each product has one photo, no size (height/width or number of stems), and the same generic care text. Add: support for several photos per product (swipeable gallery on iPhone with dots, pinch/tap to zoom), a size line per product (data field; leave empty and hide if not provided — NEEDS YOU), and per-product composition. "Ready to order" vs "Made to order" should also explain the lead time.

14. **The "Royal. A Royal Passion" product name.** It reads like a mistake and wraps badly on iPhone ("Royal. A Royal / Passion" next to "€3,000"). Rename to "Royal Passion" in all languages (RU "Королевская страсть", IT "Passione regale"), including title tags and H1. Make product card titles and prices not collide when the name wraps (price on its own line on narrow cards).

15. **Shop on iPhone.** The category chips scroll sideways but there's no visual hint (the last chip is just cut off at the edge). Add a fade at the right edge. Make product cards in a row equal height so the buttons line up (currently they don't when descriptions differ). The "Request" (outlined) vs "Add to cart" (filled) buttons look like different importance levels; make the difference intentional and explain "Request" (e.g. "Made to order — request a quote").

16. **Cart page.** On the cart page the product names use a different font from the cart drawer and the rest of the site (sans vs serif); make them consistent. The cart badge number ("21") is clipped by the edge of the header on iPhone. Items added from the shop grid have no delivery date/time, while items added from the product page do; the cart should show "Date: choose at checkout" for those so it's not confusing.

17. **Events page is empty.** It's in the main menu but only says "No open dates right now". Either hide it from the main navigation until there are dates (keep the page reachable), or turn it into a "Private workshops" page with photos, what's included, group size, price range and the request form.

18. **About page has almost no content.** It repeats the home page's single sentence and mission line, and the same photo used on the home page. Add real content: who the florist is (name, story), the studio, where it is, how long it has worked, a few real numbers. Leave the actual text as clearly marked TODO fields in the translation files for me to fill in (NEEDS YOU); build the layout so it looks complete once filled.

19. **Missing trust signals.** There are no reviews, testimonials, client photos, press, or a map/area. Add a reviews/testimonials section component (data-driven, hidden when empty) to home and weddings, and an Instagram link section. Leave content to me (NEEDS YOU).

## P2 — polish, SEO and performance

20. **Repetition of the same 4 service cards and photos.** The same four cards (and the same wedding-couple photo) appear on home, about, weddings, proposals and services, and the florist portrait is used on both home and about. On each page, don't show the card for the page you're on, and limit the strip to 3 other services. On mobile the service cards lose their descriptions; show a one-line description there too.

21. **Photo placement.** The "Events and workshops" card photo (dark flowers, black gloves) clashes with the soft pastel look of the other cards — swap it for a lighter photo from the existing set if one exists, or adjust the crop. On desktop the product page has a large empty area under the product photo; make the photo column sticky while the details scroll.

22. **Home page speed on iPhone.** Measured with a simulated slow 4G + slow phone CPU: the home page's main image appears after about 5.2 s (target under 2.5–3 s); shop ≈ 3.0 s, product ≈ 2.9 s. The home page loads ~920 KB (~490 KB images, ~300 KB JS, ~100 KB fonts). Make the hero image the only high-priority preload (the logo is preloaded too), serve a smaller mobile hero size, subset/limit font weights, and check what JavaScript isn't needed on first load (for example smooth-scroll library on mobile — native scrolling feels better on iPhone anyway; consider disabling Lenis on touch devices).

23. **SEO details.**
    - `/workshops` is a duplicate of `/events` (same content, canonical to `/events`) but is listed in the sitemap: make it a 301 redirect and remove it from the sitemap.
    - Product meta descriptions are 30–56 characters; write proper 120–155 character descriptions in all languages.
    - Add Product structured data with price and availability where missing, and `LocalBusiness/Florist` with opening hours.
    - The 404 page renders with no `lang` attribute; make it use the current language.
    - The site lives on `maksimtik.netlify.app`. Keep all URLs/canonicals driven by one `SITE_URL` setting so moving to a real domain is one change (NEEDS YOU: domain).

24. **iPhone home-screen icon.** There is no `apple-touch-icon` and no web app manifest, so "Add to Home Screen" shows a blank/screenshot icon. Add a 180×180 apple-touch-icon and a basic manifest using the existing logo mark.

25. **Brand name consistency.** The logo says "BOUTIQUE. FLOWERS", page titles and text say "Flowers Boutique", Instagram is "flowersboutique.it". Use one name everywhere in text, titles and structured data (ask me which; default to "Flowers Boutique").

26. **Instagram link** contains share-tracking junk (`?utm_source=ig_web_button_share_sheet&igsh=…`). Use the clean URL `https://www.instagram.com/flowersboutique.it/`.

27. **Contact page.** WhatsApp and Phone are listed as two cards with the same number. Merge them into one card with two actions (Call / WhatsApp). The address card says only "Lake Como, Italy": add the real area/address or delivery-area map when available (NEEDS YOU).

28. **Text consistency.** In RU, the Events page title says "мастер-классы" but the heading says "воркшопы"; pick one. Check all three languages for similar mismatches between title tags, menu labels and headings.

## Things that already work — don't break them

- Mobile menu (clear, big tap targets, closes with Esc, locks page scroll).
- Form validation messages (clear red errors, right fields).
- Cart drawer, search with an empty state, category filters and sorting.
- Strong security headers, canonical + hreflang tags, sitemap, robots rules, noindex on cart/checkout.
- Reduced-motion support and low layout shift.
Re-test each of these at the end.

## Final checklist before you say it's done

- [ ] No `[placeholder]` text anywhere, in any language.
- [ ] Every form field ≥ 16px on iPhone; no zoom on tap.
- [ ] At 393×852, nothing fixed covers text, fields, prices or buttons on home, shop, product, cart, checkout, weddings, proposals, contact.
- [ ] `/` with a German browser language goes to `/en`.
- [ ] All phone numbers are `tel:` links; footer number on one line.
- [ ] Checkout earliest-date message matches the date fields.
- [ ] After sending a checkout request, the user sees the success page.
- [ ] Weddings hero no longer fades while visible.
- [ ] Build and lint pass; screenshots at 393 / 768 / 1280 attached for the main pages.
- [ ] NEEDS YOU list with every value I must provide.
