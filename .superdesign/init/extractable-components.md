# Extractable components

## Layout components

## SiteHeader
- Source: `src/components/layout/site-header.tsx`
- Category: layout
- Description: Navy top bar with the Ron Depot logo, Stores, Wholesale, cart, account, language, and the phone menu.
- Extractable props: cartCount (number, default: 0), signedIn (boolean, default: false)
- Hardcoded: logo `/brand/logo.jpg`, navy `#01062c`, labels Stores / Wholesale / Sign in / English / Español, Lucide cart icon, all CSS

## SiteFooter
- Source: `src/components/layout/site-footer.tsx`
- Category: layout
- Description: Light footer with Stores, Wholesale, and Instagram.
- Extractable props: none
- Hardcoded: link labels, Instagram URL `https://instagram.com/rondepot`, all CSS

## MobileNav
- Source: `src/components/layout/mobile-nav.tsx`
- Category: layout
- Description: Phone menu button and slide-in panel under the header.
- Extractable props: open (boolean, default: false)
- Hardcoded: Menu and X icons, row labels, 300ms motion, all CSS

## Basic components

## Button
- Source: `src/components/ui/button.tsx`
- Category: basic
- Description: Primary, outline, secondary, ghost, destructive, and link button.
- Extractable props: none (too small to extract; keep inline)
- Hardcoded: all variants and sizes

## CategoryTile
- Source: `src/components/shop/category-tile.tsx`
- Category: basic
- Description: Category card with product photo and Anton label.
- Extractable props: label (string, default: "Ron"), href (string, default: "/catalog/ron"), imageUrl (string, default: "/categories/ron.jpg")
- Hardcoded: rounded-2xl card, gradient label, hover lift

## HeroSlider
- Source: `src/components/shop/brand-hero.tsx`
- Category: basic
- Description: Home promo carousel. Page-specific; do not extract as a shared chrome component. Design it in the home draft.
- Extractable props: none
- Hardcoded: three poster paths, 5s interval, chevrons, dots
