# Ron Depot design system

Use this file before changing shop UI. Admin screens are outside this system.

## Product

Ron Depot is a cash-and-carry drinks warehouse in Santo Domingo. Customers browse categories, build a cart, and pick up at one of two stores on Av. 27 de Febrero. The shop is bilingual (Spanish default, English). An age gate sits in front of the catalog, product, cart, and checkout.

Key pages: home, category catalog, product, cart, checkout, location, wholesale, account orders, sign-in.

The home page is a promo carousel, then an eight-category grid, then two store cards with hours and maps. The header and footer stay on every page.

## Principles

- Anton names a category, a product-page title, a product card, and a store address. Geist runs list rows: cart lines, order lines, and buy-again names, plus prices, forms, and page titles.
- One commit control from product through checkout: a pill, 56px tall, primary blue, darker hover, blue drop shadow, 200ms.
- Boldness stays on the catalog banner (photo, Anton, red ribbon) and the commit button. Cards, type, and motion stay quiet.
- Motion answers the pointer and turns off under `prefers-reduced-motion`.
- Do not add a new palette, a serif, or a display face other than Anton.

## Color

Tokens live in `src/app/globals.css`. Use the theme colors. Do not paint these as raw hex in class names.

| Token | Value | Use |
| --- | --- | --- |
| `--stage` / `bg-stage` | `#01062c` | Header, hero stage, catalog fallback |
| `--primary` | `#042085` | Commit fill, focus ring |
| `--primary-hover` / `hover:bg-primary-hover` | `#021456` | Commit hover. Darker, not a tint |
| `--brand` | `#b20e38` | Language pill, catalog ribbon, cart count, active category underline |
| `--background` | `#f6f7f9` | App background behind utility pages |
| `--foreground` | `#12141a` | Body text |
| `--muted-foreground` | `#3e4451` | Secondary text |
| `--card` | `#ffffff` | Cards and footer |
| `--border` | `#e2e5ea` | Hairline borders |
| `--secondary` | `#e7eaf6` | Soft blue fill, selected size |

Merchandise canvas is white (`PageFrame` `canvas`). Catalog, product, and cart use it. Checkout, location, wholesale, account, and auth sit on `--background`.

The default `Button` variant still lightens primary on hover (`hover:bg-primary/80`). That variant is for admin and for controls that are not a purchase commit. Shop purchase actions use `commit`.

## Type

Fonts load in `src/app/layout.tsx`: Geist (`font-sans`) and Anton (`font-anton`).

Classes live in `src/components/shop/shop-styles.ts`.

- `displayBannerClass`: catalog title. Anton, white, `text-5xl`, `md:text-7xl`.
- `displayRibbonClass`: catalog tagline on the brand-red ribbon. Leave the banner composition as it is.
- `displayProductClass`: product title. Anton, `text-4xl`, `md:text-5xl`.
- `displayLabelClass`: category tiles, product cards, and store addresses. Add the size for the surface: product card `text-xl`, store address `text-2xl`, category tile `text-2xl md:text-3xl`. Cart lines, order lines, and buy-again names stay Geist.
- `pageTitleClass`: Geist `text-3xl font-semibold` for checkout, location, wholesale, account, auth, cart, and order titles.
- `sectionTitleClass`: Geist `text-2xl font-semibold` for a section inside a page, such as the home store heading.

Line length for intros stays inside `introClass` (`max-w-2xl`). Left aligned. Body copy stays under about 70 characters.

## Layout

`PageFrame` in `src/components/shop/page-frame.tsx` is the shop column: `max-w-6xl`, `px-4`, `py-8`, vertical gap. Pass `className` when a page needs a different gap or grid.

- `width="form"` is the auth column: `max-w-md`, `py-10`.
- `canvas` wraps the column in a full-width white merchandise background. Use it on catalog results, product, and cart.

Header logo: `/brand/logo.jpg`, height 40px on phones and 56px from `sm` up, on the stage bar with a white/10 bottom border. Header links are white, `text-sm`, `font-medium`, with `hover:bg-white/10`. Classes: `src/components/layout/nav-styles.ts`.

Controls that are not commit pills are at least 44px tall (`h-11` or `size-11`).

## Actions

`Button` variants in `src/components/ui/button.tsx`:

- `commit`: pill, full width, 56px, `bg-primary`, `hover:bg-primary-hover`, blue drop shadow, hover scale 1.05, 200ms. Use for add to cart, cart checkout, place order, and auth submit. On a link, use `buttonVariants({ variant: "commit" })`.
- `quiet`: the same pill on `bg-card` with muted text and no shadow. Cart “continue shopping”.
- `default`: 44px, `rounded-lg`. Leave this for admin and for non-purchase controls such as the age-gate answers.

Text links:

- `textLinkClass`: underlined foreground. Home links to location and wholesale.
- `textLinkPrimaryClass`: primary color, 44px tall. Account and auth navigation links.

Quantity uses `quantityGroupClass`, `quantityDecreaseClass`, and `quantityIncreaseClass` on both the product page and the cart.

Focus for shop actions is a 2px ring-colored outline. Respect `prefers-reduced-motion` on scale and timed transitions.

## Cards

- `storeCardClass`: home, location, and wholesale store cards. Mobile shadow, border from `md` up. Address uses `displayLabelClass` at `text-2xl`.
- `panelClass`: bordered white panel for empty states, checkout, orders, and the age gate. Add padding at the call site.
- Category tiles stay `rounded-2xl`. Image scale on hover is 1.04 over 200ms.
- Product cards: image and name scale to 1.05 over 200ms. Do not scale the name past the image.

## Motion

- Respect `prefers-reduced-motion`. When it is set, skip autoplay, zoom, and timed transitions.
- Menu motion is 300ms ease-out. Category tiles and product cards are 200ms.
- Commit and quiet pills move in 200ms. Do not use a 600ms color fade.
- Do not add bounce, parallax scroll, or decorative gradients.

## Hero

The home hero keeps the three campaign posters and the stage. It does not add a headline on top of the poster.

- Posters come from `src/components/shop/brand-hero.tsx` (`SLIDES`): offers, news, business, with separate phone and desktop files.
- Stage height: 4:5 below `md`, `70svh` from `md` up.
- Poster fit: `object-cover`.
- Transition: opacity crossfade, 700ms. The active poster scales from 1 to 1.06 over 5 seconds.
- Interval stays 5 seconds. Pause while the pointer is over the hero or focus is inside it.
- No previous/next arrow buttons. Keep the dot buttons and the horizontal swipe.
- Reduced motion: show the active poster still, with no zoom and no autoplay.

## Leave alone

- Admin routes under `src/app/[locale]/admin`.
- Commented-out markup. Do not delete it while aligning styles.
- The catalog banner composition: photo, dark gradient, Anton title, red ribbon.
