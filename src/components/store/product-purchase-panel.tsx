"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartActions } from "@/hooks/use-cart-actions";
import WishlistToggleButton from "@/components/store/wishlist-toggle-button";

interface PurchasePanelProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  variants: string[];
}

export default function ProductPurchasePanel({
  productId,
  name,
  price,
  image,
  stock,
  variants,
}: PurchasePanelProps) {
  const router = useRouter();
  const { addToCart } = useCartActions();

  const [selectedVariant, setSelectedVariant] = useState(
    variants[0] || "Standard"
  );
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  const outOfStock = stock <= 0;

  async function handleAdd(goToCart = false) {
    if (outOfStock || busy) return;
    setBusy(true);
    await addToCart({
      productId,
      name,
      price,
      image,
      variant: selectedVariant,
      stock,
      quantity,
    });
    setBusy(false);

    if (goToCart) {
      router.push("/cart");
      return;
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 3200);
  }

  return (
    <div className="space-y-4">
      
      {variants.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Select Variant
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const selected = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedVariant(variant)}
                  className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    selected
                      ? "bg-coffee-700 text-white border-coffee-700 shadow-xs ring-2 ring-coffee-700/20"
                      : "bg-white text-coffee-800 border-coffee-300 hover:bg-coffee-50"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="inline-flex items-center self-start sm:self-auto rounded-xl border border-coffee-300 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={outOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="px-3.5 py-2.5 text-sm font-bold text-coffee-800 hover:bg-coffee-50 rounded-l-xl disabled:opacity-40 cursor-pointer"
          >
            −
          </button>
          <span className="px-4 py-2.5 text-sm font-bold text-coffee-950 min-w-[2.5rem] text-center tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            disabled={outOfStock || quantity >= stock}
            aria-label="Increase quantity"
            className="px-3.5 py-2.5 text-sm font-bold text-coffee-800 hover:bg-coffee-50 rounded-r-xl disabled:opacity-40 cursor-pointer"
          >
            +
          </button>
        </div>

        <div className="flex flex-1 gap-2.5">
          <button
            type="button"
            onClick={() => void handleAdd(false)}
            disabled={outOfStock || busy}
            className={`flex-1 py-2.5 px-4 sm:px-5 rounded-xl text-sm font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-coffee-700 hover:bg-coffee-800 text-white shadow-xs"
            }`}
          >
            {outOfStock
              ? "Out of Stock"
              : busy
              ? "Adding..."
              : added
              ? "Added to Cart ✓"
              : "Add to Cart"}
          </button>

          <button
            type="button"
            onClick={() => void handleAdd(true)}
            disabled={outOfStock || busy}
            className="flex-1 sm:flex-initial py-2.5 px-4 sm:px-5 rounded-xl bg-coffee-950 hover:bg-coffee-900 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Buy Now
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <WishlistToggleButton productId={productId} variant="button" />
        {added && (
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
          >
            Added to cart · View Cart →
          </Link>
        )}
      </div>
    </div>
  );
}
