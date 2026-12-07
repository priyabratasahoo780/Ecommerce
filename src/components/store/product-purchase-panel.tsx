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
  const lineTotal = (price * quantity).toFixed(2);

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
    <div className="space-y-5">
      {variants.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Option / Size
            </span>
            <span className="font-bold text-coffee-950">{selectedVariant}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const selected = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedVariant(variant)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                    selected
                      ? "bg-coffee-950 text-white border-coffee-950 shadow-2xs"
                      : "bg-white text-coffee-800 border-coffee-300 hover:border-coffee-500 hover:bg-coffee-50"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <dl className="divide-y divide-coffee-100 border-y border-coffee-100 text-xs">
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Availability
          </dt>
          <dd
            className={`font-semibold ${
              outOfStock ? "text-rose-600" : "text-coffee-950"
            }`}
          >
            {outOfStock ? "Out of Stock" : "In Stock"}
          </dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Easy Returns
          </dt>
          <dd className="font-semibold text-coffee-950">7-day return window</dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Delivery
          </dt>
          <dd className="font-semibold text-coffee-950">
            {price >= 50 ? "Free express shipping" : "Standard ($50+ free)"}
          </dd>
        </div>
      </dl>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center h-11 rounded-full border border-coffee-300 bg-white px-1 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={outOfStock || quantity <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded-full text-sm font-bold text-coffee-800 hover:bg-coffee-100 flex items-center justify-center disabled:opacity-40 cursor-pointer transition"
            >
              −
            </button>
            <span className="px-2.5 text-sm font-bold text-coffee-950 min-w-[2rem] text-center tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
              disabled={outOfStock || quantity >= stock}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded-full text-sm font-bold text-coffee-800 hover:bg-coffee-100 flex items-center justify-center disabled:opacity-40 cursor-pointer transition"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleAdd(false)}
            disabled={outOfStock || busy}
            className={`flex-1 h-11 px-5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-coffee-950 hover:bg-coffee-800 text-white"
            }`}
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
              />
            </svg>
            <span className="tabular-nums">
              {outOfStock
                ? "Out of Stock"
                : busy
                ? "Adding..."
                : added
                ? "Added to Cart ✓"
                : `Add to Cart · $${lineTotal}`}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleAdd(true)}
            disabled={outOfStock || busy}
            className="flex-1 h-11 px-5 rounded-full border border-coffee-200 bg-coffee-100/80 hover:bg-coffee-200/80 text-coffee-950 text-sm font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Buy now
          </button>

          <WishlistToggleButton productId={productId} variant="circle" />
        </div>
      </div>

      {added && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs">
          <span className="font-semibold text-emerald-800">
            Added {quantity} × {selectedVariant} to your bag
          </span>
          <Link
            href="/cart"
            className="font-bold text-emerald-700 hover:underline"
          >
            View Cart →
          </Link>
        </div>
      )}
    </div>
  );
}
