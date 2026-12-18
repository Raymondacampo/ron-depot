# Page dependency trees

Shared chrome on every page below comes from `src/app/[locale]/layout.tsx`. Wholesale keeps only the logo header.

- `src/components/layout/site-header.tsx`
  - `src/components/layout/account-menu.tsx`
    - `src/components/layout/menu-link.tsx`
    - `src/components/layout/nav-styles.ts`
  - `src/components/layout/cart-link.tsx`
    - `src/components/shop/cart-provider.tsx`
    - `src/components/layout/nav-styles.ts`
  - `src/components/layout/locale-switcher.tsx`
  - `src/components/layout/mobile-nav.tsx`
    - `src/components/layout/cart-link.tsx`
    - `src/components/layout/locale-switcher.tsx`
    - `src/components/layout/menu-link.tsx`
- `src/components/layout/site-footer.tsx`
- `src/components/shop/cart-provider.tsx`
- `src/components/shop/loading-label.tsx`

## / (Home)
Entry: `src/app/[locale]/(shop)/page.tsx`
Layout: locale layout
Dependencies:
- `src/components/shop/brand-hero.tsx`
- `src/components/shop/category-tile.tsx`
  - `src/components/shop/category-icon.tsx`
  - `src/lib/catalog.ts`
- `src/components/shop/store-map.tsx`
- `src/lib/catalog.ts`
- `src/lib/i18n/navigation.ts`

Renders a promo carousel (offers, news, business posters), an 8-tile category grid (ron, cerveza, whisky, vodka, tequila, vino, champan, gin), and two Santo Domingo store cards with hours and maps.

## /location
Entry: `src/app/[locale]/(shop)/location/page.tsx`
Dependencies:
- `src/components/shop/hours-list.tsx`
- `src/components/shop/store-map.tsx`
- `src/lib/catalog.ts`

## /wholesale
Entry: `src/app/[locale]/(shop)/wholesale/page.tsx`
Chrome: logo-only header from `src/components/layout/shop-chrome.tsx`. Footer, cart notice, and product search stay off.
Dependencies:
- `src/components/shop/wholesale-admin-sign-in.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/input.tsx`
  - `src/components/ui/label.tsx`

Renders a fake admin-panel sign-in. The form does not authenticate.

## /catalog/[category]
Entry: `src/app/[locale]/(shop)/(gated)/catalog/[category]/page.tsx`
Layout: locale + `src/app/[locale]/(shop)/(gated)/layout.tsx`
Dependencies:
- `src/app/[locale]/(shop)/(gated)/layout.tsx`
  - `src/components/shop/age-gate.tsx`
    - `src/components/ui/button.tsx`
- `src/components/shop/category-icon.tsx`
- `src/components/shop/product-card.tsx`
  - `src/components/ui/badge.tsx`
- `src/components/shop/loading-label.tsx`
- `src/lib/catalog.ts`

## /products/[slug]
Entry: `src/app/[locale]/(shop)/(gated)/products/[slug]/page.tsx`
Layout: locale + gated
Dependencies:
- `src/components/shop/add-to-cart.tsx`
  - `src/components/shop/cart-provider.tsx`
  - `src/components/ui/badge.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/label.tsx`
- `src/components/shop/loading-label.tsx`

## /cart
Entry: `src/app/[locale]/(shop)/(gated)/cart/page.tsx`
Layout: locale + gated
Dependencies:
- `src/components/shop/cart-view.tsx`
  - `src/components/shop/cart-provider.tsx`
  - `src/components/ui/button.tsx`

## /checkout
Entry: `src/app/[locale]/(shop)/(gated)/checkout/page.tsx`
Layout: locale + gated
Dependencies:
- `src/components/shop/checkout-form.tsx`
  - `src/components/shop/cart-provider.tsx`
  - `src/components/shop/hours-list.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/input.tsx`
  - `src/components/ui/label.tsx`
  - `src/components/ui/textarea.tsx`
- `src/components/shop/loading-label.tsx`

## /sign-in
Entry: `src/app/[locale]/(auth)/sign-in/page.tsx`
Dependencies:
- `src/components/shop/auth-forms.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/input.tsx`
  - `src/components/ui/label.tsx`
- `src/components/shop/loading-label.tsx`

## /account/orders
Entry: `src/app/[locale]/(shop)/account/orders/page.tsx`
Dependencies:
- `src/components/shop/loading-label.tsx`
- `src/lib/i18n/navigation.ts`

## /admin/products
Entry: `src/app/[locale]/admin/products/page.tsx`
Layout: locale + `src/app/[locale]/admin/layout.tsx`
Dependencies:
- `src/app/[locale]/admin/layout.tsx`
- `src/components/shop/loading-label.tsx`
- `src/lib/i18n/navigation.ts`
