"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface ProductSortSelectProps {
  currentSort: string;
}

export function ProductSortSelect({ currentSort }: ProductSortSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleSortChange(nextSort: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (nextSort && nextSort !== "newest") {
      next.set("sort", nextSort);
    } else {
      next.delete("sort");
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="catalog-sort"
        className="text-xs font-semibold text-stone-500 shrink-0"
      >
        Sort by
      </label>
      <select
        id="catalog-sort"
        name="sort"
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        aria-label="Sort products"
        className="rounded-xl border border-coffee-200 bg-white px-3 py-2 text-xs font-semibold text-coffee-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700 transition cursor-pointer"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating_desc">Top Rated</option>
        <option value="name">Name: A to Z</option>
      </select>
    </div>
  );
}
