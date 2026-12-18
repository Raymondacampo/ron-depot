import { cookies } from "next/headers";

import { ProductSearch } from "@/components/shop/product-search";
import { AGE_COOKIE } from "@/lib/catalog";
import { toSearchableProduct } from "@/lib/search";
import { listSearchableProducts } from "@/server/catalog";

export async function ProductSearchLoader() {
  const age = (await cookies()).get(AGE_COOKIE)?.value;
  if (age === "under") {
    return null;
  }

  const ageOk = age === "ok";
  const products = ageOk ? (await listSearchableProducts()).map(toSearchableProduct) : [];

  return <ProductSearch ageOk={ageOk} products={products} />;
}
