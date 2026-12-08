# Theme tokens

Tailwind v4. No `tailwind.config`. Tokens live in `src/app/globals.css`. The shop design system that should be followed for new UI is `.superdesign/design-system.md`. shadcn style is base-nova (`components.json`). Fonts are loaded in `src/app/layout.tsx`: Geist (`--font-geist-sans`) and Anton (`--font-anton-family`).

## Color palette (`:root`)

| Token | Value | Role |
| --- | --- | --- |
| --background | #f6f7f9 | Page background behind utility pages |
| --foreground | #12141a | Body text |
| --card | #ffffff | Cards and footer |
| --card-foreground | #12141a | Card text |
| --popover | #ffffff | Popovers |
| --popover-foreground | #12141a | Popover text |
| --primary | #042085 | Primary blue, focus ring |
| --primary-hover | #021456 | Commit button hover |
| --primary-foreground | #ffffff | Text on primary |
| --stage | #01062c | Header, hero, catalog fallback (`bg-stage`) |
| --secondary | #e7eaf6 | Soft blue fill |
| --secondary-foreground | #12141a | Text on secondary |
| --muted | #eef0f4 | Muted fill |
| --muted-foreground | #3e4451 | Secondary text |
| --accent | #e7eaf6 | Accent fill |
| --accent-foreground | #042085 | Accent text |
| --brand | #b20e38 | Brand red |
| --destructive | #9f1239 | Errors |
| --border | #e2e5ea | Hairline borders |
| --input | #e2e5ea | Input borders |
| --ring | #042085 | Focus ring |
| --radius | 0.5rem | Base radius |

`.dark` exists in the stylesheet but the shop does not apply a `.dark` class. Do not copy token values out of this note into components. Read `globals.css` when a value is in doubt. This file does not paste the stylesheet.

## Type

- Sans: Geist. Interface titles, prices, forms, and body.
- Display: Anton (`font-anton`), uppercase. Category tiles, product cards, product-page titles, and store addresses. Cart lines, order lines, and buy-again names stay Geist.
- Page titles: Geist `text-3xl font-semibold` (`pageTitleClass`).
- Section titles: Geist `text-2xl font-semibold` (`sectionTitleClass`).
- Touch target: 44px for controls. Commit and quiet pills are 56px (`h-14`).

Shared class strings: `src/components/shop/shop-styles.ts`.

## Spacing, radius, layout

- Shop column: `PageFrame`, `max-w-6xl` with `px-4`. Auth uses `width="form"` (`max-w-md`).
- Merchandise canvas: `PageFrame` `canvas` (white) on catalog, product, and cart.
- Radius scale: sm 0.6, md 0.8, lg 1, xl 1.4, 2xl 1.8, 3xl 2.2, 4xl 2.6 times `--radius` (0.5rem).
- Commit and quiet pills are `rounded-full`. Inputs and panels use `rounded-lg`. Category tiles use `rounded-2xl`.
- Store cards: `shadow-md` on mobile, border and no shadow from `md`.
- Breakpoints: Tailwind defaults. Phone nav below `md` (768px). Hero aspect changes at `md`.

## Motion already in the product

- Mobile menu: 300ms ease-out translate, rows stagger 40ms. Disabled under `prefers-reduced-motion`.
- Category tiles: 200ms lift and image scale 1.04. Disabled under reduced motion.
- Product cards: 200ms image and name scale 1.05. Disabled under reduced motion.
- Commit and quiet pills: 200ms color, shadow, and scale 1.05. Disabled under reduced motion.
- Hero carousel: opacity crossfade 700ms. Active poster scales from 1 to 1.06 over 5 seconds. Interval 5000ms. Autoplay stops for reduced motion, hover, and focus.
