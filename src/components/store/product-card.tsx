"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCartActions } from "@/hooks/use-cart-actions";
import WishlistToggleButton from "@/components/store/wishlist-toggle-button";
import { SafeProductImage } from "@/components/ui/safe-product-image";
import type { ProductDTO } from "@/lib/services/product.service";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  const outOfStock = product.stock <= 0;
  const image = product.images[0] || DEFAULT_PRODUCT_IMAGE;

  async function handleQuickAdd() {
    if (outOfStock || busy) return;
    setBusy(true);
    await addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image,
      variant: product.variants[0] || "Standard",
      stock: product.stock,
      quantity: 1,
    });
    setBusy(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2600);
  }

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-coffee-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-coffee-300 transition-all duration-200">
      <div>
        <div className="relative aspect-[4/3] bg-coffee-50 overflow-hidden">
          <Link href={`/products/${product.id}`} className="block w-full h-full">
            <SafeProductImage
              src={image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <WishlistToggleButton productId={product.id} />
          </div>

          {outOfStock ? (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-coffee-950/85 text-white shadow-xs backdrop-blur-xs">
              Out of Stock
            </span>
          ) : product.isFeatured ? (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-coffee-700 text-white shadow-xs">
              Featured
            </span>
          ) : null}

          {added && (
            <Link
              href="/cart"
              className="absolute bottom-2.5 inset-x-3 py-1.5 px-3 rounded-xl bg-emerald-600/95 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-between shadow-sm backdrop-blur-xs transition"
            >
              <span>Added to Cart ✓</span>
              <span className="underline">View Cart →</span>
            </Link>
          )}
        </div>

        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="font-semibold uppercase tracking-wide text-coffee-700 hover:underline truncate"
            >
              {product.category}
            </Link>
            {product.numReviews > 0 ? (
              <span className="text-amber-600 font-semibold shrink-0 tabular-nums">
                ★ {product.rating.toFixed(1)} ({product.numReviews})
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded-md bg-coffee-100 text-stone-600 font-semibold shrink-0 text-[10px]">
                New
              </span>
            )}
          </div>

          <Link href={`/products/${product.id}`} className="block">
            <h3 className="text-sm font-bold text-coffee-950 line-clamp-1 group-hover:text-coffee-700 transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-stone-500 line-clamp-2 min-h-[2rem]">
            {product.description}
          </p>
        </div>
      </div>

      <div className="px-4 pb-4 pt-3 border-t border-coffee-100 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-base font-extrabold text-coffee-950 tabular-nums">
            ${product.price.toFixed(2)}
          </span>
          <span
            className={`text-[11px] font-semibold ${
              product.stock > 5
                ? "text-emerald-600"
                : product.stock > 0
                ? "text-amber-600"
                : "text-rose-600"
            }`}
          >
            {product.stock > 5
              ? `${product.stock} in stock`
              : product.stock > 0
              ? `Only ${product.stock} left`
              : "Out of stock"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={outOfStock || busy}
            onClick={() => void handleQuickAdd()}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-coffee-950 hover:bg-coffee-900 text-white"
            }`}
          >
            {outOfStock
              ? "Out of Stock"
              : busy
              ? "Adding..."
              : added
              ? "Added ✓"
              : "Add to Cart"}
          </button>

          <Link
            href={`/products/${product.id}`}
            className="text-center py-1.5 px-3 rounded-lg bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold transition"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
