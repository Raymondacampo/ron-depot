"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { CART_KEY } from "@/lib/catalog";

const CART_EVENT = "ron-depot-cart";

export type CartLine = {
  variantId: string;
  quantity: number;
};

export type AddNoticeDetails = {
  productName: string;
  imageUrl: string;
  sizeLabel: string;
  priceCents: number;
};

export type AddNotice = AddNoticeDetails & {
  id: number;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  addNotice: AddNotice | null;
  add: (variantId: string, quantity: number, stock: number, notice: AddNoticeDetails) => boolean;
  setQuantity: (variantId: string, quantity: number, stock: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  dismissAddNotice: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function parseCart(raw: string): CartLine[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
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

function readCart(): CartLine[] {
  return parseCart(localStorage.getItem(CART_KEY) ?? "[]");
}

function writeCart(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeCart(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CART_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CART_EVENT, onStoreChange);
  };
}

function getCartSnapshot() {
  return localStorage.getItem(CART_KEY) ?? "[]";
}

function getServerCartSnapshot() {
  return "[]";
}

function subscribeReady() {
  return () => {};
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const lines = useMemo(() => parseCart(raw), [raw]);
  const [addNotice, setAddNotice] = useState<AddNotice | null>(null);
  const addNoticeIdRef = useRef(0);

  const commit = useCallback((next: CartLine[]) => {
    writeCart(next);
  }, []);

  const add = useCallback(
    (variantId: string, quantity: number, stock: number, notice: AddNoticeDetails) => {
      if (stock <= 0 || quantity < 1) {
        return false;
      }
      const current = readCart();
      const existing = current.find((line) => line.variantId === variantId);
      const previousQuantity = existing?.quantity ?? 0;
      const nextQuantity = Math.min(stock, previousQuantity + quantity);
      const addedQuantity = nextQuantity - previousQuantity;
      if (addedQuantity < 1) {
        return false;
      }
      const next = existing
        ? current.map((line) =>
            line.variantId === variantId ? { ...line, quantity: nextQuantity } : line,
          )
        : [...current, { variantId, quantity: nextQuantity }];
      commit(next);
      addNoticeIdRef.current += 1;
      setAddNotice({
        id: addNoticeIdRef.current,
        quantity: addedQuantity,
        productName: notice.productName,
        imageUrl: notice.imageUrl,
        sizeLabel: notice.sizeLabel,
        priceCents: notice.priceCents,
      });
      return true;
    },
    [commit],
  );

  const dismissAddNotice = useCallback(() => {
    setAddNotice(null);
  }, []);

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
    () => ({ lines, ready, addNotice, add, setQuantity, remove, clear, dismissAddNotice }),
    [lines, ready, addNotice, add, setQuantity, remove, clear, dismissAddNotice],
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
