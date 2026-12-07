"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import ProductCard from "@/components/store/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProductDTO } from "@/lib/services/product.service";

export default function WishlistClient() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let active = true;
    async function loadSaved() {
      setLoading(true);
      const results = await Promise.all(
        productIds.map(async (id) => {
          const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
          if (!res.ok) return null;
          const data = await res.json();
          return data.product as ProductDTO;
        })
      );
      if (active) {
        setProducts(results.filter((p): p is ProductDTO => Boolean(p)));
        setLoading(false);
      }
    }

    void loadSaved();
    return () => {
      active = false;
    };
  }, [hasHydrated, productIds]);

  const displayed = productIds.length === 0 ? [] : products;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-coffee-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-coffee-950">My Wishlist</h1>
          <p className="text-sm text-stone-500">
            {!hasHydrated
              ? "Loading your saved products..."
              : `${productIds.length} saved product${productIds.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs font-semibold text-coffee-700 hover:underline"
        >
          Browse More Products →
        </Link>
      </div>

      {!hasHydrated || loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-coffee-200 bg-white overflow-hidden"
            >
              <div className="aspect-[4/3] bg-coffee-200" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-20 rounded bg-coffee-200" />
                <div className="h-4 w-3/4 rounded bg-coffee-200" />
                <div className="h-3 w-full rounded bg-coffee-100" />
                <div className="pt-2 grid grid-cols-2 gap-2">
                  <div className="h-8 rounded-lg bg-coffee-200" />
                  <div className="h-8 rounded-lg bg-coffee-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((product) => (
            <div key={product.id} className="flex flex-col gap-2">
              <ProductCard product={product} />
              <button
                type="button"
                onClick={() => removeItem(product.id)}
                className="w-full py-2 rounded-xl border border-coffee-200 bg-white hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold text-stone-500 transition cursor-pointer"
              >
                Remove from Wishlist
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
