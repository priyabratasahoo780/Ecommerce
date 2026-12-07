"use client";

import { useState } from "react";
import Link from "next/link";
import { SafeProductImage } from "@/components/ui/safe-product-image";
import { formatSlugLabel } from "@/lib/format";

export interface CategorySummary {
  name: string;
  count: number;
  subCategories: string[];
  image?: string;
}

export function CategoriesDirectory({
  categories,
}: {
  categories: CategorySummary[];
}) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const filtered = normalized
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(normalized) ||
          c.subCategories.some(
            (s) =>
              s.toLowerCase().includes(normalized) ||
              formatSlugLabel(s).toLowerCase().includes(normalized)
          )
      )
    : categories;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-coffee-200 bg-gradient-to-r from-white to-coffee-50 p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter departments or subcategories (e.g. clothing, earbuds)..."
            aria-label="Filter categories"
            className="w-full rounded-xl border border-coffee-200 bg-coffee-50/70 px-3.5 py-2.5 text-sm text-coffee-950 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-600/25 focus:border-coffee-600 transition"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="px-3 py-1.5 rounded-lg bg-coffee-100 hover:bg-coffee-200 text-coffee-800 text-xs font-semibold transition cursor-pointer"
            >
              Clear
            </button>
          )}
          <span className="px-3 py-1.5 rounded-xl bg-coffee-100 border border-coffee-200 text-xs font-bold text-coffee-800 tabular-nums">
            Showing {filtered.length} of {categories.length} departments
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-coffee-300 bg-white space-y-2">
          <p className="text-base font-bold text-coffee-950">
            No matching categories found
          </p>
          <p className="text-sm text-stone-500">
            Try a different department or subcategory keyword.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-2 px-4 py-2 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            Show All Categories
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-coffee-200 bg-white p-2 shadow-xs hover:border-coffee-600 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-b from-coffee-50 to-coffee-100">
                <SafeProductImage
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-coffee-950/85 via-coffee-950/45 to-transparent p-3.5 pt-10 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-coffee-100/90 mt-0.5 tabular-nums">
                      {cat.count} product{cat.count === 1 ? "" : "s"}
                    </p>
                  </div>

                  <span className="w-8 h-8 rounded-full bg-white text-coffee-900 group-hover:bg-coffee-700 group-hover:text-white flex items-center justify-center text-sm font-bold shadow-xs shrink-0 transition-colors">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
