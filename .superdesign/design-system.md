# Ron Depot design system

## Product

Ron Depot is a cash-and-carry drinks warehouse in Santo Domingo. Customers browse categories, build a cart, and pick up at one of two stores on Av. 27 de Febrero. The shop is bilingual (Spanish default, English). An age gate sits in front of the catalog, product, cart, and checkout.

Key pages: home, category catalog, product, cart, checkout, location, wholesale, account orders, sign-in.

The home page is a promo carousel, then an eight-category grid, then two store cards with hours and maps. The header and footer stay on every page.

## Brand and styling

Use only these values.

- Header and hero stage: `#01062c`
- Primary blue: `#042085` (`--primary`, focus ring)
- Brand red: `#b20e38` (`--brand`), used for the active language pill
- Page background: `#f6f7f9`
- Body text: `#12141a`
- Muted text: `#3e4451`
- Card and footer: `#ffffff`
- Borders: `#e2e5ea`
- Soft blue fill: `#e7eaf6`
- Sans: Geist (`font-sans`). Do not introduce a serif or a display face other than Anton.
- Display: Anton (`font-anton`), uppercase, tight tracking. Used for store addresses and category names, not for body copy.
- Content column: `max-w-6xl`, horizontal padding `px-4`.
- Radius: `--radius` 0.5rem. Controls use `rounded-lg`. Category tiles use `rounded-2xl`.
- Controls are at least 44px tall (`h-11`).
- Header logo: `/brand/logo.jpg`, height 40px on phones and 56px from `sm` up, on the navy bar with a white/10 bottom border.
- Header links are white, `text-sm`, `font-medium`, with `hover:bg-white/10`.

## Motion

- Respect `prefers-reduced-motion`. When it is set, skip autoplay, zoom, and timed transitions.
- Existing menu motion is 300ms ease-out. Category tiles lift 200ms and scale images to 1.04. Match that restraint.
- Do not add bounce, parallax scroll, or decorative gradients.

## Hero requirements

The home hero keeps the three campaign posters and the navy stage. It does not add a headline on top of the poster.

- Posters, in order: `/brand/slides/offers.jpg`, `/brand/slides/news.jpg`, `/brand/slides/business.jpg`
- Stage height: `70svh` below `md`, `50svh` from `md` up
- Poster fit: `object-contain`, centered, fully visible. Do not crop type off the artwork.
- Transition: opacity crossfade. Active poster scales slowly from 1 to about 1.06.
- Interval stays 5 seconds. Pause while the pointer is over the hero or focus is inside it.
- No previous/next arrow buttons. Keep small dot buttons and allow a horizontal swipe.
- Reduced motion: show the active poster still, with no zoom and no autoplay.
