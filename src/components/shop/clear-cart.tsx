"use client";

import { useEffect } from "react";

import { useCart } from "@/components/shop/cart-provider";

export function ClearCart() {
  const { clear } = useCart();

  useEffect(() => {
    clear();
  }, [clear]);

  return null;
}
