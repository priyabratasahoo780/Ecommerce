"use client";

import React from "react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistToggleButton({
  productId,
  variant = "icon",
}: {
  productId: string;
  variant?: "icon" | "button" | "circle";
}) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleItem = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    s.hasHydrated ? s.productIds.includes(productId) : false
  );

  const active = hasHydrated && isWishlisted;

  if (variant === "circle") {
    return (
      <button
        type="button"
        onClick={() => toggleItem(productId)}
        aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={active}
        className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 transition cursor-pointer ${
          active
            ? "border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100"
            : "border-coffee-300 bg-white text-coffee-800 hover:bg-coffee-50 hover:border-coffee-400"
        }`}
      >
        <svg
          className="w-4 h-4"
          fill={active ? "currentColor" : "none"}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>
    );
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => toggleItem(productId)}
        aria-pressed={active}
        className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition cursor-pointer ${
          active
            ? "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : "border-coffee-300 bg-white text-coffee-800 hover:bg-coffee-50"
        }`}
      >
        <svg
          className="w-4 h-4"
          fill={active ? "currentColor" : "none"}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <span>{active ? "Saved in Wishlist" : "Add to Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleItem(productId)}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`p-2 rounded-full border shadow-xs transition cursor-pointer ${
        active
          ? "bg-rose-50 border-rose-200 text-rose-600"
          : "bg-white/90 border-coffee-200 text-stone-500 hover:text-rose-600"
      }`}
    >
      <svg
        className="w-4 h-4"
        fill={active ? "currentColor" : "none"}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
}
