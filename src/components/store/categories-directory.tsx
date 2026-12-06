"use client";

import { useState } from "react";
import Link from "next/link";
import { formatSlugLabel, getCategoryAccent } from "@/lib/format";

export interface CategorySummary {
  name: string;
  count: number;
  subCategories: string[];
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-coffee-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter departments or subcategories (e.g. electronics, earbuds)..."
            aria-label="Filter categories"
            className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-3.5 py-2 text-sm text-coffee-950 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition"
          />
        </div>
        <p className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
          Showing {filtered.length} of {categories.length} departments
        </p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cat, idx) => {
            const accent = getCategoryAccent(idx);
            const visibleSubs = cat.subCategories.slice(0, 6);
            const extraCount = cat.subCategories.length - visibleSubs.length;

            return (
              <div
                key={cat.name}
                className="group flex flex-col justify-between rounded-2xl border border-coffee-200/80 bg-white p-5 shadow-xs hover:border-coffee-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/categories/${encodeURIComponent(cat.name)}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xs font-extrabold shrink-0 ${accent}`}
                      >
                        {cat.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="text-base font-bold text-coffee-950 group-hover:text-coffee-700 truncate transition-colors">
                        {cat.name}
                      </span>
                    </Link>

                    <span className="px-2.5 py-1 rounded-full bg-coffee-100 text-coffee-800 text-[11px] font-bold tabular-nums shrink-0">
                      {cat.count} item{cat.count === 1 ? "" : "s"}
                    </span>
                  </div>

                  {visibleSubs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {visibleSubs.map((sub) => (
                        <Link
                          key={sub}
                          href={`/categories/${encodeURIComponent(cat.name)}/${encodeURIComponent(sub)}`}
                          className="px-2.5 py-1 rounded-lg border border-coffee-200/80 bg-coffee-50 hover:bg-coffee-100 hover:border-coffee-200 hover:text-coffee-800 text-[11px] font-medium text-coffee-800 transition"
                        >
                          {formatSlugLabel(sub)}
                        </Link>
                      ))}
                      {extraCount > 0 && (
                        <Link
                          href={`/categories/${encodeURIComponent(cat.name)}`}
                          className="px-2.5 py-1 rounded-lg bg-coffee-100 text-[11px] font-semibold text-stone-500 hover:text-coffee-700 transition"
                        >
                          +{extraCount} more
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-coffee-100 flex items-center justify-between">
                  <Link
                    href={`/categories/${encodeURIComponent(cat.name)}`}
                    className="text-xs font-semibold text-coffee-700 hover:text-coffee-800 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Explore {cat.name}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <span className="text-[11px] text-stone-400">
                    {cat.subCategories.length} subcategor
                    {cat.subCategories.length === 1 ? "y" : "ies"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
