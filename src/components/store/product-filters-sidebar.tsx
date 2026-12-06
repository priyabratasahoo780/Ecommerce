"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface ProductFiltersSidebarProps {
  categories: string[];
  subCategories: string[];
  brands: string[];
}

export function ProductFiltersSidebar({
  categories,
  subCategories,
  brands,
}: ProductFiltersSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subCategory") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentSort = searchParams.get("sort") || "";

  const formKey = `${currentSearch}|${currentMinPrice}|${currentMaxPrice}`;

  const activeFilterCount = [
    currentSearch,
    currentCategory,
    currentSubCategory,
    currentBrand,
    currentMinPrice,
    currentMaxPrice,
  ].filter(Boolean).length;

  function navigateWithUpdates(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      const trimmed = value.trim();
      if (trimmed) {
        next.set(key, trimmed);
      } else {
        next.delete(key);
      }
    }
    next.delete("page");
    if (currentSort && !next.get("sort")) {
      next.set("sort", currentSort);
    }
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    navigateWithUpdates({
      search: String(fd.get("search") ?? ""),
      minPrice: String(fd.get("minPrice") ?? ""),
      maxPrice: String(fd.get("maxPrice") ?? ""),
    });
  }

  return (
    <div className="rounded-2xl border border-coffee-200/80 bg-white p-4 sm:p-5 space-y-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-coffee-100 pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-600">
            Filter Products
          </h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-coffee-700 text-white text-[10px] font-bold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Link
            href="/products"
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Reset all
          </Link>
        )}
      </div>

      <form key={formKey} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="sidebar-search"
            className="block text-xs font-semibold text-coffee-800 mb-1.5"
          >
            Search
          </label>
          <div className="relative">
            <input
              id="sidebar-search"
              name="search"
              type="search"
              defaultValue={currentSearch}
              placeholder="Search keyword or brand..."
              className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-xs text-coffee-950 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sidebar-category"
            className="block text-xs font-semibold text-coffee-800 mb-1.5"
          >
            Category
          </label>
          <select
            id="sidebar-category"
            name="category"
            value={currentCategory}
            onChange={(e) => navigateWithUpdates({ category: e.target.value })}
            className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-xs font-medium text-coffee-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="sidebar-subcategory"
            className="block text-xs font-semibold text-coffee-800 mb-1.5"
          >
            Subcategory
          </label>
          <select
            id="sidebar-subcategory"
            name="subCategory"
            value={currentSubCategory}
            onChange={(e) =>
              navigateWithUpdates({ subCategory: e.target.value })
            }
            className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-xs font-medium text-coffee-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition cursor-pointer"
          >
            <option value="">All Subcategories</option>
            {subCategories.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="sidebar-brand"
            className="block text-xs font-semibold text-coffee-800 mb-1.5"
          >
            Brand
          </label>
          <select
            id="sidebar-brand"
            name="brand"
            value={currentBrand}
            onChange={(e) => navigateWithUpdates({ brand: e.target.value })}
            className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-xs font-medium text-coffee-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition cursor-pointer"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-semibold text-coffee-800 mb-1.5">
            Price Range ($)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <input
              name="minPrice"
              type="number"
              min="0"
              defaultValue={currentMinPrice}
              placeholder="Min $"
              aria-label="Minimum price"
              className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-2.5 py-2 text-xs text-coffee-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition"
            />
            <input
              name="maxPrice"
              type="number"
              min="0"
              defaultValue={currentMaxPrice}
              placeholder="Max $"
              aria-label="Maximum price"
              className="w-full rounded-xl border border-coffee-200 bg-coffee-50 px-2.5 py-2 text-xs text-coffee-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          Apply Search &amp; Price
        </button>
      </form>

      <div className="pt-3 border-t border-coffee-100 space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
          Quick Categories
        </p>
        <div className="flex flex-wrap gap-1.5">
          {categories.slice(0, 10).map((cat) => {
            const active = currentCategory === cat;
            return (
              <Link
                key={cat}
                href={
                  active
                    ? "/products"
                    : `/products?category=${encodeURIComponent(cat)}`
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  active
                    ? "bg-coffee-700 text-white shadow-2xs"
                    : "bg-coffee-100 hover:bg-coffee-100 hover:text-coffee-800 text-coffee-800"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
