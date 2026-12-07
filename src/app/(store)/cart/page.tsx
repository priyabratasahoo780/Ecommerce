"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/use-cart-actions";
import { EmptyState } from "@/components/ui/empty-state";
import { SafeProductImage } from "@/components/ui/safe-product-image";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/cart-utils";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const [checkingOut, setCheckingOut] = useState(false);
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const { increaseQty, decreaseQty, removeFromCart, clearAllCart } =
    useCartActions();

  if (!hasHydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="border-b border-coffee-200 pb-4 flex justify-between items-end">
          <div className="space-y-2">
            <div className="h-7 w-40 rounded-lg bg-coffee-200" />
            <div className="h-4 w-28 rounded-lg bg-coffee-100" />
          </div>
          <div className="h-4 w-28 rounded-lg bg-coffee-100" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="p-4 rounded-2xl border border-coffee-200 bg-white flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-coffee-200" />
                  <div className="space-y-2">
                    <div className="h-4 w-44 rounded bg-coffee-200" />
                    <div className="h-3 w-24 rounded bg-coffee-100" />
                  </div>
                </div>
                <div className="h-8 w-24 rounded-xl bg-coffee-200" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 rounded-2xl border border-coffee-200 bg-white p-6 space-y-4">
            <div className="h-6 w-36 rounded bg-coffee-200" />
            <div className="h-20 rounded-xl bg-coffee-100" />
            <div className="h-11 rounded-xl bg-coffee-200" />
          </div>
        </div>
      </div>
    );
  }

  const { totalQuantity, subtotal, shippingFee, total } =
    calculateCartTotals(items);
  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  async function handleProceedToCheckout() {
    if (checkingOut) return;
    setCheckingOut(true);

    const synced =
      typeof window !== "undefined" &&
      Boolean(window.sessionStorage.getItem("novamart-synced-user"));

    if (synced) {
      router.push("/checkout");
      return;
    }

    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json();
      if (data?.user?.id) {
        router.push("/checkout");
        return;
      }
    } catch {
    }

    router.push("/login?callbackUrl=/checkout");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-coffee-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-coffee-950">Shopping Cart</h1>
          <p className="text-sm text-stone-500">
            {totalQuantity} item{totalQuantity === 1 ? "" : "s"} in your cart
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs font-semibold text-coffee-700 hover:underline"
        >
          ← Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add products from the storefront — your cart is saved automatically."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void clearAllCart()}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear Cart
              </button>
            </div>

            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="p-4 rounded-2xl border border-coffee-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="w-20 h-20 rounded-xl bg-coffee-50 border border-coffee-200 overflow-hidden shrink-0"
                  >
                    <SafeProductImage
                      src={item.image || DEFAULT_PRODUCT_IMAGE}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-sm font-bold text-coffee-950 hover:text-coffee-700 truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Variant: <span className="font-semibold">{item.variant}</span>
                    </p>
                    <p className="text-xs text-stone-500">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="inline-flex items-center rounded-xl border border-coffee-300 bg-coffee-50">
                    <button
                      type="button"
                      onClick={() => void decreaseQty(item.productId, item.variant)}
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="px-2.5 py-1 text-sm font-bold text-coffee-800 hover:bg-coffee-200/70 rounded-l-xl disabled:opacity-40 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-coffee-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void increaseQty(item.productId, item.variant)}
                      disabled={item.quantity >= item.stock}
                      aria-label="Increase quantity"
                      className="px-2.5 py-1 text-sm font-bold text-coffee-800 hover:bg-coffee-200/70 rounded-r-xl disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[76px]">
                    <p className="text-sm font-extrabold text-coffee-950">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <button
                      type="button"
                      onClick={() => void removeFromCart(item.productId, item.variant)}
                      className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-coffee-200 bg-white p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-bold text-coffee-950">Order Summary</h2>

            <div className="rounded-xl bg-coffee-50 border border-coffee-200/80 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span
                  className={
                    subtotal >= FREE_SHIPPING_THRESHOLD
                      ? "text-emerald-700"
                      : "text-coffee-800"
                  }
                >
                  {subtotal >= FREE_SHIPPING_THRESHOLD
                    ? "You unlocked FREE shipping!"
                    : `Add $${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for free shipping`}
                </span>
                <span className="text-stone-500 tabular-nums">
                  {shippingProgress}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-coffee-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    subtotal >= FREE_SHIPPING_THRESHOLD
                      ? "bg-emerald-500"
                      : "bg-coffee-700"
                  }`}
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal ({totalQuantity} items)</span>
                <span className="font-semibold text-coffee-950 tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span className="font-semibold text-coffee-950 tabular-nums">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600">Free</span>
                  ) : (
                    `$${shippingFee.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="pt-3 border-t border-coffee-100 flex justify-between text-base font-extrabold text-coffee-950 tabular-nums">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={checkingOut}
              onClick={() => void handleProceedToCheckout()}
              className="w-full py-3 px-4 rounded-xl bg-coffee-700 hover:bg-coffee-800 disabled:opacity-60 text-white text-sm font-bold shadow-xs transition cursor-pointer"
            >
              {checkingOut ? "Preparing Checkout..." : "Proceed to Checkout →"}
            </button>

            <p className="text-[11px] text-center text-stone-500">
              Cash on Delivery available · 7-day easy returns
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
