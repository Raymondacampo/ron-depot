# Ron Depot

Spanish-first liquor shop for in-store pickup in Santo Domingo. English is the second locale. Checkout records a pickup order and does not charge a card.

## Requirements

- Node.js 20.9 or newer
- pnpm 10
- Docker, for PostgreSQL 16

## Setup

```bash
pnpm install
cp .env.example .env
```

Fill in `.env`. `DATABASE_URL` in the example matches Docker Compose:

`postgresql://rondepot:rondepot@localhost:5432/rondepot`

Generate a long random value for `BETTER_AUTH_SECRET`. Keep `BETTER_AUTH_URL=http://localhost:3000`.

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8 characters or more) if you want the seed to create an admin. Leave `BLOB_READ_WRITE_TOKEN` empty until you upload product images. Leave `RESEND_API_KEY` empty to print password-reset links in the server log. `RESEND_FROM` is the From address used when Resend is configured.

```bash
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to `/es`.

## Hero images

Each home promo has a phone file and a desktop file in `public/brand/slides/`. Replace the files in place. The paths in `src/components/shop/brand-hero.tsx` stay the same.

| Screen | File | Size |
| --- | --- | --- |
| Phone, under 768px, 4:5 | `offers-mobile.jpg`, `news-mobile.jpg`, `business-mobile.jpg` | 1080×1350 |
| Desktop, 768px and up, about 2.4:1 | `offers-desktop.jpg`, `news-desktop.jpg`, `business-desktop.jpg` | 2400×1000 |

Keep the product and the headline in the middle. The frame crops the edges, and the active slide zooms slightly.

## Walkthrough

1. A fresh seed shows 64 products across the eight shop categories, with placeholder images and a few sizes on offer.
2. Spanish is the default. Switching to English translates the interface and the product descriptions, and keeps the rest of the route.
3. Choosing “Soy menor de 18” blocks the catalog. Choosing “Tengo 18 años o más” is remembered and allows browsing.
4. Add a size before signing in, change the quantity, and confirm an unavailable size cannot be added.
5. Checkout sends an anonymous shopper to sign-in and returns with the cart.
6. Sign-up, sign-in, and forgot-password work. Without `RESEND_API_KEY`, the reset link is printed in the server log.
7. Placing an order requires a phone and one of the two stores, decrements stock, and opens a confirmation with the address and hours.
8. Monday–Saturday shows 9:00–22:00 and Sunday shows 9:00–18:00 for both addresses.
9. Orders and Buy again match the account. A cancelled order is absent from Buy again, and its stock is restored once.
10. An admin, and only an admin, can edit a product, upload an image when Blob is configured, change stock, and move order status.
11. A missing Blob token fails the upload with an on-screen explanation.
12. Keyboard-only use can finish the age gate, catalog, cart, and checkout. Focus and labels stay visible.
