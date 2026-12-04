# Theme tokens

Tailwind v4. No `tailwind.config`. Tokens live in `src/app/globals.css`. shadcn style is base-nova (`components.json`). Fonts are loaded in `src/app/layout.tsx`: Geist (`--font-geist-sans`) and Anton (`--font-anton-family`).

## Color palette (`:root`)

| Token | Value | Role |
| --- | --- | --- |
| --background | #f6f7f9 | Page background |
| --foreground | #12141a | Body text |
| --card | #ffffff | Cards and footer |
| --card-foreground | #12141a | Card text |
| --popover | #ffffff | Popovers |
| --popover-foreground | #12141a | Popover text |
| --primary | #042085 | Primary blue, focus ring |
| --primary-foreground | #ffffff | Text on primary |
| --secondary | #e7eaf6 | Soft blue fill |
| --secondary-foreground | #12141a | Text on secondary |
| --muted | #eef0f4 | Muted fill |
| --muted-foreground | #3e4451 | Secondary text |
| --accent | #e7eaf6 | Accent fill |
| --accent-foreground | #042085 | Accent text |
| --brand | #b20e38 | Brand red (active language, admin link) |
| --destructive | #9f1239 | Errors |
| --border | #e2e5ea | Hairline borders |
| --input | #e2e5ea | Input borders |
| --ring | #042085 | Focus ring |
| --radius | 0.5rem | Base radius |
| header / hero stage | #01062c | Hardcoded navy, not a CSS variable |

`.dark` exists in the stylesheet but the shop does not apply a `.dark` class.

## Type

- Sans: Geist, fallback ui-sans-serif, system-ui. Body and headings.
- Display: Anton (`font-anton`), uppercase, used for store addresses and category labels.
- UI size: text-sm (14px) in the header, text-base (16px) in inputs, text-2xl for section titles and mobile menu rows.
- Touch target: 44px (`h-11`, `min-h-11`, `size-11`).

## Spacing, radius, layout

- Content width: `max-w-6xl` (72rem) with `px-4`.
- Radius scale: sm 0.6, md 0.8, lg 1, xl 1.4, 2xl 1.8, 3xl 2.2, 4xl 2.6 times `--radius` (0.5rem). Buttons and inputs use `rounded-lg`. Category tiles use `rounded-2xl`.
- Shadows: category tiles `shadow-md` on mobile; store cards `shadow-md` on mobile and `md:shadow-none`.
- Breakpoints: Tailwind defaults. Phone nav below `md` (768px). Hero aspect changes at `sm` (640px).

## Motion already in the product

- Mobile menu: 300ms ease-out translate, rows stagger 40ms. Disabled under `prefers-reduced-motion`.
- Category tiles: 200ms lift and image scale 1.04. Disabled under reduced motion.
- Hero carousel: 5000ms hard cut. Autoplay stops for reduced motion, hover, and focus. No crossfade yet.

## Raw `src/app/globals.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-anton: var(--font-anton-family), Impact, sans-serif;
  --color-brand: var(--brand);
  --font-heading: var(--font-sans);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

:root {
  --background: #f6f7f9;
  --foreground: #12141a;
  --card: #ffffff;
  --card-foreground: #12141a;
  --popover: #ffffff;
  --popover-foreground: #12141a;
  --primary: #042085;
  --primary-foreground: #ffffff;
  --secondary: #e7eaf6;
  --secondary-foreground: #12141a;
  --muted: #eef0f4;
  --muted-foreground: #3e4451;
  --accent: #e7eaf6;
  --accent-foreground: #042085;
  --brand: #b20e38;
  --destructive: #9f1239;
  --border: #e2e5ea;
  --input: #e2e5ea;
  --ring: #042085;
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --radius: 0.5rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}

html.menu-open,
html.menu-open body {
  overflow: hidden;
}
```
