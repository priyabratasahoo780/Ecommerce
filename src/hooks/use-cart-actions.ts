"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore, type CartItem } from "@/lib/stores/cart.store";

const SYNC_KEY = "novamart-synced-user";

async function persistDbCartIfLoggedIn(
  items: CartItem[],
  isAuthenticated: boolean
) {
  if (typeof window === "undefined") return;
  const isLoggedIn =
    isAuthenticated || Boolean(window.sessionStorage.getItem(SYNC_KEY));
  if (!isLoggedIn) return;

  await fetch("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "replace",
      items: items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      })),
    }),
  });
}

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const clearCart = useCartStore((s) => s.clearCart);

  const addToCart = useCallback(
    async (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      addItem(item);
      const next = useCartStore.getState().items;
      await persistDbCartIfLoggedIn(next, isAuthenticated);
    },
    [addItem, isAuthenticated]
  );

  const increaseQty = useCallback(
    async (productId: string, variant: string) => {
      increaseQuantity(productId, variant);
      const next = useCartStore.getState().items;
      await persistDbCartIfLoggedIn(next, isAuthenticated);
    },
    [increaseQuantity, isAuthenticated]
  );

  const decreaseQty = useCallback(
    async (productId: string, variant: string) => {
      decreaseQuantity(productId, variant);
      const next = useCartStore.getState().items;
      await persistDbCartIfLoggedIn(next, isAuthenticated);
    },
    [decreaseQuantity, isAuthenticated]
  );

  const removeFromCart = useCallback(
    async (productId: string, variant: string) => {
      removeItem(productId, variant);
      const next = useCartStore.getState().items;
      await persistDbCartIfLoggedIn(next, isAuthenticated);
    },
    [removeItem, isAuthenticated]
  );

  const clearAllCart = useCallback(async () => {
    clearCart();
    await persistDbCartIfLoggedIn([], isAuthenticated);
  }, [clearCart, isAuthenticated]);

  return {
    addToCart,
    increaseQty,
    decreaseQty,
    removeFromCart,
    clearAllCart,
  };
}
