"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

const SYNC_KEY = "novamart-synced-user";

export default function CartSync() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? null;
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    if (!hasHydrated || status === "loading") return;

    if (!userId) {
      const prevSynced = window.sessionStorage.getItem(SYNC_KEY);
      if (prevSynced) {
        window.sessionStorage.removeItem(SYNC_KEY);
        clearCart();
      }
      return;
    }

    let cancelled = false;
    const syncedUser = window.sessionStorage.getItem(SYNC_KEY);

    async function runSync() {
      if (syncedUser !== userId) {
        const localItems = useCartStore.getState().items;
        const res = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "merge",
            items: localItems.map((i) => ({
              productId: i.productId,
              variant: i.variant,
              quantity: i.quantity,
            })),
          }),
        });
        if (res.ok && !cancelled) {
          const data = await res.json();
          window.sessionStorage.setItem(SYNC_KEY, userId as string);
          setItems(data.items ?? []);
          if (localItems.length > 0 || (data.items ?? []).length > 0) {
            router.refresh();
          }
        }
      } else {
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = await res.json();
          setItems(data.items ?? []);
        }
      }
    }

    void runSync();

    return () => {
      cancelled = true;
    };
  }, [userId, status, hasHydrated, setItems, clearCart, router]);

  return null;
}
