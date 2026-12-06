import { Suspense } from "react";
import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { ProductSortSelect } from "@/components/store/product-sort-select";
import { listProducts } from "@/lib/services/product.service";

export const revalidate = 60;

type SearchParamsProps = {
  searchParams: Promise<{
    search?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
    sort?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: SearchParamsProps) {
  const resolved = await searchParams;
  const search = resolved?.search?.trim() || "";
  const category = resolved?.category?.trim() || "";
  const subCategory = resolved?.subCategory?.trim() || "";
  const brand = resolved?.brand?.trim() || "";
  const minPrice = resolved?.minPrice ? Number(resolved.minPrice) : undefined;
  const maxPrice = resolved?.maxPrice ? Number(resolved.maxPrice) : undefined;
  const sort = resolved?.sort?.trim() || "newest";
  const page = Math.max(1, Number.parseInt(resolved?.page || "1", 10) || 1);

  const { products, total, totalPages } = await listProducts({
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort,
    page,
    limit: 12,
  });

  const buildHref = (
    overrides: Partial<Record<string, string | undefined>> = {}
  ) => {
    const state: Record<string, string> = {};
    if (search) state.search = search;
    if (category) state.category = category;
    if (subCategory) state.subCategory = subCategory;
    if (brand) state.brand = brand;
    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      state.minPrice = String(minPrice);
    }
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      state.maxPrice = String(maxPrice);
    }
    if (sort && sort !== "newest") state.sort = sort;

    for (const [k, v] of Object.entries(overrides)) {
      if (v) state[k] = v;
      else delete state[k];
    }

    const params = new URLSearchParams(state);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const buildPageHref = (pageNum: number) =>
    buildHref({ page: pageNum > 1 ? String(pageNum) : undefined });

  const hasFilters = Boolean(
    search ||
      category ||
      subCategory ||
      brand ||
      (minPrice !== undefined && !Number.isNaN(minPrice)) ||
      (maxPrice !== undefined && !Number.isNaN(maxPrice))
  );

  const rangeStart = total === 0 ? 0 : (page - 1) * 12 + 1;
  const rangeEnd = total === 0 ? 0 : Math.min(total, rangeStart + products.length - 1);

  const pageNumbers: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pageNumbers.push(p);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-coffee-200/80 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-coffee-950">Products Catalog</h1>
          <p className="text-sm text-stone-500 tabular-nums">
            {total === 0
              ? "No products found"
              : `Showing ${rangeStart}–${rangeEnd} of ${total} product${
                  total === 1 ? "" : "s"
                }`}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-9 w-36 rounded-xl bg-coffee-100 animate-pulse" />
          }
        >
          <ProductSortSelect currentSort={sort} />
        </Suspense>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-stone-500">Active:</span>
          {search && (
            <Link
              href={buildHref({ search: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-coffee-100 text-coffee-800 border border-coffee-200 font-semibold hover:bg-coffee-200 transition"
            >
              <span>Search: &ldquo;{search}&rdquo;</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          {category && (
            <Link
              href={buildHref({ category: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-coffee-100 text-coffee-800 border border-coffee-200 font-semibold hover:bg-coffee-200 transition"
            >
              <span>{category}</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          {subCategory && (
            <Link
              href={buildHref({ subCategory: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-semibold hover:bg-purple-100 transition"
            >
              <span>Sub: {subCategory}</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          {brand && (
            <Link
              href={buildHref({ brand: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-coffee-100 text-coffee-800 border border-coffee-200 font-semibold hover:bg-coffee-200 transition"
            >
              <span>Brand: {brand}</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          {minPrice !== undefined && !Number.isNaN(minPrice) && (
            <Link
              href={buildHref({ minPrice: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold hover:bg-emerald-100 transition"
            >
              <span>Min: ${minPrice}</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          {maxPrice !== undefined && !Number.isNaN(maxPrice) && (
            <Link
              href={buildHref({ maxPrice: undefined })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold hover:bg-emerald-100 transition"
            >
              <span>Max: ${maxPrice}</span>
              <span aria-hidden="true">×</span>
            </Link>
          )}
          <Link
            href="/products"
            className="text-rose-600 font-semibold hover:underline ml-1"
          >
            Clear all
          </Link>
        </div>
      )}

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border border-dashed border-coffee-300 rounded-2xl bg-white space-y-3">
          <h2 className="text-base font-bold text-coffee-950">
            No products match your filters
          </h2>
          <p className="text-sm text-stone-500">
            Try removing one or more filters to browse the full catalog.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl bg-coffee-700 text-white text-xs font-semibold hover:bg-coffee-800 transition"
          >
            Reset Filters
          </Link>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-coffee-200">
          <p className="text-xs text-stone-500 tabular-nums">
            Page {page} of {totalPages}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {page > 1 && (
              <Link
                href={buildPageHref(page - 1)}
                className="px-3 py-1.5 rounded-xl border border-coffee-200 bg-white hover:bg-coffee-50 text-xs font-semibold text-coffee-800 transition"
              >
                ← Prev
              </Link>
            )}
            {pageNumbers.map((p, idx) => {
              const prev = pageNumbers[idx - 1];
              const showEllipsis = prev && p - prev > 1;
              return (
                <span key={p} className="inline-flex items-center gap-1.5">
                  {showEllipsis && (
                    <span className="px-1.5 text-xs text-stone-400">…</span>
                  )}
                  <Link
                    href={buildPageHref(p)}
                    aria-current={p === page ? "page" : undefined}
                    className={`min-w-[32px] h-8 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center tabular-nums transition ${
                      p === page
                        ? "bg-coffee-700 text-white shadow-xs"
                        : "border border-coffee-200 bg-white hover:bg-coffee-50 text-coffee-800"
                    }`}
                  >
                    {p}
                  </Link>
                </span>
              );
            })}
            {page < totalPages && (
              <Link
                href={buildPageHref(page + 1)}
                className="px-3 py-1.5 rounded-xl border border-coffee-200 bg-white hover:bg-coffee-50 text-xs font-semibold text-coffee-800 transition"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
