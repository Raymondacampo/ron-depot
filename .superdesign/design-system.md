# Ron Depot design system

Use this file before changing shop UI. Admin screens are outside this system.

## Product

Ron Depot is a cash-and-carry drinks warehouse in Santo Domingo. Customers browse categories, build a cart, and pick up at one of two stores on Av. 27 de Febrero. The shop is bilingual (Spanish default, English). An age gate sits in front of the catalog, product, cart, and checkout.

Key pages: home, category catalog, product, cart, checkout, location, wholesale, account orders, sign-in.

The home page is a promo carousel, then an eight-category grid, then a brand-red stores band, then two store cards with hours and maps. The header and footer stay on every page except wholesale, which keeps only the logo bar so the visitor can return to the shop.

## Principles

- Anton names a category, a product-page title, a product card, a store address, the home stores band, and the location page title. Geist runs list rows: cart lines, order lines, and buy-again names, plus prices, forms, and page titles.
- One commit control from product through checkout: a pill, 56px tall, primary blue, darker hover, blue drop shadow, 200ms.
- Boldness stays on the catalog banner (photo, Anton, red ribbon), the location banner (stage, Anton, red ribbon, no photo), and the commit button. Cards, type, and motion stay quiet.
- Motion answers the pointer and turns off under `prefers-reduced-motion`.
- Do not add a new palette, a serif, or a display face other than Anton.

## Color

Tokens live in `src/app/globals.css`. Use the theme colors. Do not paint these as raw hex in class names.

| Token | Value | Use |
| --- | --- | --- |
| `--stage` / `bg-stage` | `#01062c` | Header, hero stage, catalog fallback, location banner |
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

- `displayBannerClass`: catalog title and the location page title. Anton, white, `text-5xl`, `md:text-7xl`.
- `displayRibbonClass`: catalog tagline and the location pickup line, on the brand-red ribbon. Leave the catalog banner composition as it is.
- `displayProductClass`: product title. Anton, `text-4xl`, `md:text-5xl`.
- `displayLabelClass`: category tiles, product cards, and store addresses. Add the size for the surface: product card `text-xl`, store address `text-2xl`, category tile `text-2xl md:text-3xl`. Cart lines, order lines, and buy-again names stay Geist.
- `displayBandClass`: the home stores heading. Anton, white, `text-3xl`, `md:text-4xl`, `lg:text-5xl`, on a full-bleed brand-red bar.
- `pageTitleClass`: Geist `text-3xl font-semibold` for checkout, wholesale, account, auth, cart, and order titles. The location title uses `displayBannerClass`.
- `sectionTitleClass`: Geist `text-2xl font-semibold` for a section inside a page. The home stores heading uses `displayBandClass`.

Line length for intros stays inside `introClass` (`max-w-2xl`). Left aligned. Body copy stays under about 70 characters.

## Layout

`PageFrame` in `src/components/shop/page-frame.tsx` is the shop column: `max-w-6xl`, `px-4`, `py-8`, vertical gap. Pass `className` when a page needs a different gap or grid.

- `width="form"` is the auth column: `max-w-md`, `py-10`.
- `canvas` wraps the column in a full-width white merchandise background. Use it on catalog results, product, and cart.

Header logo: `/brand/logo.jpg`, height 40px on phones and 56px from `sm` up, on the stage bar with a white/10 bottom border. Header links are white, `text-sm`, `font-medium`, with `hover:bg-white/10`. Classes: `src/components/layout/nav-styles.ts`.

From `md` up, Bebidas / Drinks sits before Tiendas. The pointer over the word or the list opens a navy dropdown under the word: Ofertas, then the eight categories, in the header’s type (`text-sm`, white, `hover:bg-white/10`). Leaving both closes it. The panel eases in over 300ms. The phone menu is unchanged and already lists those shelves. The catalog strip stays on catalog pages.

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

- `storeCardClass`: home and location store cards. Mobile shadow, border from `md` up. Address uses `displayLabelClass` at `text-2xl`.
- `panelClass`: bordered white panel for empty states, checkout, orders, and the age gate. Add padding at the call site.
- Category tiles stay `rounded-2xl`. Image scale on hover is 1.04 over 200ms.
- Product cards: image and name scale to 1.05 over 200ms. Do not scale the name past the image.

## Motion

- Respect `prefers-reduced-motion`. When it is set, skip autoplay, zoom, and timed transitions.
- Menu motion is 300ms ease-out. Category tiles and product cards are 200ms.
- Commit and quiet pills move in 200ms. Do not use a 600ms color fade.
- Do not add bounce, parallax scroll, or decorative gradients.

## Loading screen

The first visit, a refresh, and a slower page change cover the shop with a full-viewport `bg-stage` screen. The Ron Depot logo sits in the center, larger than the header mark, with a loading wheel under it. There is no visible blurb. Screen readers hear `States.loading`.

- The cover is `src/components/shop/loading-screen.tsx`. It sits above the age gate so the unfinished page stays hidden.
- The wheel is a white track with a brand-red arc. It spins only when `prefers-reduced-motion` is not set.
- The first-load cover fades out over 200ms once the document is ready. Reduced motion skips the fade. There is no extra wait after the page is ready.
- Fast, already-prefetched navigations skip the screen. Footer streaming and cart hydration keep their small loading text.

## Hero

The home hero keeps the three campaign posters and the stage. It does not add a headline on top of the poster.

- Posters come from `src/components/shop/brand-hero.tsx` (`SLIDES`): offers, news, business, with separate phone and desktop files.
- Stage height: 4:5 below `md`, `70svh` from `md` up.
- Poster fit: `object-cover`.
- Transition: opacity crossfade, 700ms. The active poster scales from 1 to 1.06 over 5 seconds.
- Interval stays 5 seconds. Pause while the pointer is over the hero or focus is inside it.
- No previous/next arrow buttons. Keep the dot buttons and the horizontal swipe.
- Reduced motion: show the active poster still, with no zoom and no autoplay.

## Wholesale

The wholesale page is a fake staff entrance. It does not sign anyone in and does not open `/admin`.

- Chrome on this route is the stage header with the logo only. Footer, cart notice, and product search stay off.
- The column uses `PageFrame` `width="form"`. The title uses `pageTitleClass`. A short staff line sits under the title.
- The form sits in `panelClass`. Email and password start empty. Submit uses `Button` `variant="commit"` and does nothing.
- There is no create-account link and no forgot-password link.

## Location

The location page opens with a full-width stage banner, then the utility background and the two store cards.

- Field is `bg-stage`. No photo and no gradient.
- The title uses `displayBannerClass`. The pickup line uses `displayRibbonClass`.
- The banner is a sibling above `PageFrame`, full bleed in `main`, left aligned in `max-w-6xl px-4`. Vertical padding is `py-10 md:py-16`.
- Store cards stay `storeCardClass`: address, city, map, and hours. Do not restyle them to match the banner.

## Offers

Ofertas is a shelf, not a drink category. Bottles stay in their drink category. Combos have no drink category and appear only on `/catalog/ofertas`.

The home list sits under the eight category tiles and above the stores, inside `PageFrame`. It uses the same offer cards as the Ofertas catalog: chip, stacked prices, and the size link. The shelf name is centered Anton, white, and uppercase, sitting on `/brand/layer-red-paint-stroke.png`. The stroke is sized to the word, not the column. The product grid under it stays left aligned in `PageFrame`. Eight cards show first. Load more reveals eight more and hides when every offer is visible. Load more and the link to `/catalog/ofertas` are both `h-11` bordered pills on `bg-card`. Neither control is the blue commit pill or a brand-red pill. The offers frame ends with `pb-10 md:pb-16`, so the white shelf closes before the stores band. The section is omitted when there are no offers. Ofertas is not a tile in the category grid. It stays first in the catalog nav and the phone menu. The hero carousel still includes the offers poster.

On the product page, a discounted size keeps the same card as the other sizes: name and stock only. A small brand-red chip hangs on the top-left corner and reads Oferta. The large price above the sizes is the offer price while that size is selected, with the regular price smaller, muted, and struck. A click from the Ofertas card opens that size already selected. A click from the drink catalog does not.

## Home banners

Brand red does one job in a single glance: the control you press, or the band you read. A full section sits between two uses of brand red.

- Shelf name: the paint stroke, centered and sized to the word. Ofertas is the one merchandise shout on the home page.
- Section break: a full-bleed band, left-aligned Anton. The stores band is this. Its color is not the color of the nearest control.
- Page arrival: navy stage, Anton title, short red ribbon. Catalog and location only.
- Another product list on the home page uses `sectionTitleClass`. The category grid stays untitled. The tiles are the navigation.

## Home stores

The stores heading is a full-bleed `bg-brand` bar between the offers list and the store cards. It is a section break, quieter than the Ofertas stroke above it.

- The bar is a sibling above the stores `PageFrame`, full bleed in the home canvas. The heading uses `displayBandClass`, left aligned in `max-w-6xl px-4`. Vertical padding is `py-5 md:py-7`.
- Spanish wraps to two lines on a phone and sits on one line once the column is wide. English stays on one line.
- Store cards stay `storeCardClass`. The location and wholesale links stay `textLinkClass`. The frame under the bar uses `pt-6 md:pt-8`.

## Add to cart notice

A successful add shows a confirmation. Remove, quantity changes, and clearing the cart after an order stay silent. The header cart count remains the lasting proof after the notice leaves.

- Below `md`, the notice is a full-bleed bottom sheet: `bg-card`, flush with the bottom edge including `safe-area-inset-bottom`. Inner content sits in `max-w-6xl` with `px-4`. The product row stacks above the action.
- From `md` up, the notice is a hug-content card in the top-right: `bg-card`, `rounded-2xl`, hairline `border-border`, and a soft shadow. Width follows the product row and View cart pill, capped near `24rem`. It sits `right-4`, 12px below the site header while that header is on screen, and `top-4` after the header scrolls away, so it never covers the cart icon. Inner layout stays stacked.
- Copy is `Added to cart` / `Agregado al carrito`, Geist `text-base font-medium`, with a primary `Check`. The product row shows the image, Geist product name, size, `Quantity {count}` / `Cantidad {count}` for this add, and the size price. Dismiss is a 44px close control.
- `View cart` / `Ver carrito` is a quiet pill to `/cart`, with a cart icon and the same brand-red count badge as the header. The accessible name includes the cart count.
- One notice at a time. A second add replaces it and restarts a 6 second timer. The timer pauses while the pointer is over the notice or focus is inside it. The notice leaves on View cart, dismiss, timeout, or arrival at `/cart`.
- Phone entrance is a 200ms slide up from below the viewport. Desktop entrance is a 200ms slide in from the right. Under `prefers-reduced-motion`, the notice appears with no movement.
- The product page does not keep a second added line under the commit button.

## Leave alone

- Admin routes under `src/app/[locale]/admin`.
- Commented-out markup. Do not delete it while aligning styles.
- The catalog banner composition: photo, dark gradient, Anton title, red ribbon.
