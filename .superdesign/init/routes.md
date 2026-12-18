# Routes

Next.js 16 App Router. Locales `es` (default) and `en`, always prefixed (`/es/...`, `/en/...`). File group `(shop)` does not appear in the URL. `(gated)` adds the age gate. `(auth)` is sign-in and password pages. Shared chrome is `src/app/[locale]/layout.tsx` (header, main, footer).

## Shop

| URL | File | Layout | What it renders |
| --- | --- | --- | --- |
| `/[locale]` | `src/app/[locale]/(shop)/page.tsx` | locale | Home. Promo carousel, category tiles, two store cards with maps. |
| `/[locale]/location` | `src/app/[locale]/(shop)/location/page.tsx` | locale | Store hours and maps. |
| `/[locale]/wholesale` | `src/app/[locale]/(shop)/wholesale/page.tsx` | locale | Fake admin-panel sign-in. Logo-only header. The form does not authenticate. |
| `/[locale]/catalog/[category]` | `src/app/[locale]/(shop)/(gated)/catalog/[category]/page.tsx` | locale + gated | Product grid for one category. Age gate if the cookie is missing. |
| `/[locale]/products/[slug]` | `src/app/[locale]/(shop)/(gated)/products/[slug]/page.tsx` | locale + gated | Product detail and add to cart. |
| `/[locale]/cart` | `src/app/[locale]/(shop)/(gated)/cart/page.tsx` | locale + gated | Cart lines and checkout link. |
| `/[locale]/checkout` | `src/app/[locale]/(shop)/(gated)/checkout/page.tsx` | locale + gated | Pickup checkout form. |
| `/[locale]/age-restricted` | `src/app/[locale]/(shop)/age-restricted/page.tsx` | locale | Under-18 block. |
| `/[locale]/orders/[id]` | `src/app/[locale]/(shop)/orders/[id]/page.tsx` | locale | Order confirmation. |
| `/[locale]/account/orders` | `src/app/[locale]/(shop)/account/orders/page.tsx` | locale | Signed-in order list. |
| `/[locale]/account/orders/[id]` | `src/app/[locale]/(shop)/account/orders/[id]/page.tsx` | locale | One past order. |
| `/[locale]/account/buy-again` | `src/app/[locale]/(shop)/account/buy-again/page.tsx` | locale | Reorder list. |

## Auth

| URL | File | What it renders |
| --- | --- | --- |
| `/[locale]/sign-in` | `src/app/[locale]/(auth)/sign-in/page.tsx` | Sign-in form. |
| `/[locale]/sign-up` | `src/app/[locale]/(auth)/sign-up/page.tsx` | Sign-up form. |
| `/[locale]/forgot-password` | `src/app/[locale]/(auth)/forgot-password/page.tsx` | Password reset request. |
| `/[locale]/reset-password` | `src/app/[locale]/(auth)/reset-password/page.tsx` | New password form. |

## Admin

| URL | File | Layout | What it renders |
| --- | --- | --- | --- |
| `/[locale]/admin/products` | `src/app/[locale]/admin/products/page.tsx` | locale + `src/app/[locale]/admin/layout.tsx` | Product list. Admin only. |
| `/[locale]/admin/products/new` | `src/app/[locale]/admin/products/new/page.tsx` | locale + admin | New product form. |
| `/[locale]/admin/products/[id]` | `src/app/[locale]/admin/products/[id]/page.tsx` | locale + admin | Edit product and image. |
| `/[locale]/admin/orders` | `src/app/[locale]/admin/orders/page.tsx` | locale + admin | All orders. |
| `/[locale]/admin/orders/[id]` | `src/app/[locale]/admin/orders/[id]/page.tsx` | locale + admin | Order detail and status. |

There is no separate router config. Routing is the file tree above plus `src/lib/i18n/routing.ts` (`locales: ["es", "en"]`, `localePrefix: "always"`).
