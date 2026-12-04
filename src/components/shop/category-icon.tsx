import {
  Barrel,
  Beer,
  BottleWine,
  Citrus,
  FlaskRound,
  GlassWater,
  Sparkles,
  Wine,
  type LucideIcon,
} from "lucide-react";

import type { CategorySlug } from "@/lib/catalog";

const ICONS: Record<CategorySlug, LucideIcon> = {
  ron: BottleWine,
  whisky: Barrel,
  vodka: GlassWater,
  gin: Citrus,
  tequila: FlaskRound,
  vino: Wine,
  champan: Sparkles,
  cerveza: Beer,
};

export function CategoryIcon({ slug, className }: { slug: CategorySlug; className?: string }) {
  const Icon = ICONS[slug];
  return <Icon aria-hidden="true" className={className} />;
}
