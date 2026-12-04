"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { CART_KEY } from "@/lib/catalog";

export type CartLine = {
  variantId: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  add: (variantId: string, quantity: number, stock: number) => boolean;
  setQuantity: (variantId: string, quantity: number, stock: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = JSON.parse(raw ?? "[]") as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.flatMap((line) => {
      if (!line || typeof line !== "object") {
        return [];
      }
      const variantId = "variantId" in line ? String(line.variantId) : "";
      const quantity = "quantity" in line ? Number(line.quantity) : 0;
      if (!variantId || !Number.isInteger(quantity) || quantity < 1) {
        return [];
      }
      return [{ variantId, quantity }];
    });
  } catch {
    return [];
  }
}

function writeCart(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readCart());
    setReady(true);
  }, []);

  const commit = useCallback((next: CartLine[]) => {
    setLines(next);
    writeCart(next);
  }, []);

  const add = useCallback(
    (variantId: string, quantity: number, stock: number) => {
      if (stock <= 0 || quantity < 1) {
        return false;
      }
      const current = readCart();
      const existing = current.find((line) => line.variantId === variantId);
      const nextQuantity = Math.min(stock, (existing?.quantity ?? 0) + quantity);
      const next = existing
        ? current.map((line) =>
            line.variantId === variantId ? { ...line, quantity: nextQuantity } : line,
          )
        : [...current, { variantId, quantity: Math.min(stock, quantity) }];
      commit(next);
      return true;
    },
    [commit],
  );

  const setQuantity = useCallback(
    (variantId: string, quantity: number, stock: number) => {
      if (quantity < 1) {
        commit(readCart().filter((line) => line.variantId !== variantId));
        return;
      }
      const capped = Math.min(Math.max(stock, 0), quantity);
      commit(
        readCart().map((line) =>
          line.variantId === variantId ? { ...line, quantity: capped } : line,
        ),
      );
    },
    [commit],
  );

  const remove = useCallback(
    (variantId: string) => {
      commit(readCart().filter((line) => line.variantId !== variantId));
    },
    [commit],
  );

  const clear = useCallback(() => {
    commit([]);
  }, [commit]);

  const value = useMemo(
    () => ({ lines, ready, add, setQuantity, remove, clear }),
    [lines, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) {
    throw new Error("useCart must be used within CartProvider");
  }
  return value;
}
