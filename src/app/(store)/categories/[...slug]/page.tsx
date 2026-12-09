import { Suspense } from "react";
import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { ProductSortSelect } from "@/components/store/product-sort-select";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";
import { formatSlugLabel } from "@/lib/format";

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
};

export default async function CategoryCatchAllPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;
  const sort = resolvedSearch?.sort || "newest";
  const page = Math.max(1, Number.parseInt(resolvedSearch?.page || "1", 10) || 1);

  const [{ products, total, totalPages }, categoryTree] = await Promise.all([
    listProducts({
      category,
      subCategory,
      sort,
      page,
      limit: 12,
    }),
    getCategoryTree(),
  ]);

  const currentCat = categoryTree.find(
    (c) => c.name.toLowerCase() === category.toLowerCase()
  );
  const siblingSubs = currentCat?.subCategories || [];

  const basePath = subCategory
    ? `/categories/${encodeURIComponent(category)}/${encodeURIComponent(subCategory)}`
    : `/categories/${encodeURIComponent(category)}`;

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#D5D9D9] bg-white px-3.5 py-2 text-xs shadow-2xs"
      >
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[#007185] hover:bg-[#EAEDED] hover:text-[#C7511F] font-semibold transition"
        >
          <svg
            className="w-3.5 h-3.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
            />
          </svg>
          <span>Categories</span>
        </Link>

        <span className="text-slate-400 font-bold" aria-hidden="true">
          ›
        </span>

        {subCategory ? (
          <>
            <Link
              href={`/categories/${encodeURIComponent(category)}`}
              className="px-2 py-0.5 rounded-lg text-[#007185] hover:bg-[#EAEDED] hover:text-[#C7511F] font-semibold transition"
            >
              {category}
            </Link>
            <span className="text-slate-400 font-bold" aria-hidden="true">
              ›
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#131921] text-[#E69F00] font-bold">
              {formatSlugLabel(subCategory)}
            </span>
          </>
        ) : (
          <span className="px-2.5 py-0.5 rounded-lg bg-[#131921] text-[#E69F00] font-bold">
            {category}
          </span>
        )}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-coffee-200/80 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-coffee-950">
            {subCategory
              ? `${category} — ${formatSlugLabel(subCategory)}`
              : category}
          </h1>
          <p className="text-sm text-stone-500 tabular-nums">
            {total} product{total === 1 ? "" : "s"} found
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

      {siblingSubs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/categories/${encodeURIComponent(category)}`}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              !subCategory
                ? "bg-coffee-700 text-white border-coffee-700 shadow-2xs"
                : "bg-white text-stone-600 border-coffee-200 hover:bg-coffee-50"
            }`}
          >
            All {category}
          </Link>
          {siblingSubs.map((sub) => {
            const active = subCategory?.toLowerCase() === sub.toLowerCase();
            return (
              <Link
                key={sub}
                href={`/categories/${encodeURIComponent(category)}/${encodeURIComponent(sub)}`}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  active
                    ? "bg-coffee-700 text-white border-coffee-700 shadow-2xs"
                    : "bg-white text-stone-600 border-coffee-200 hover:bg-coffee-100 hover:text-coffee-800"
                }`}
              >
                {formatSlugLabel(sub)}
              </Link>
            );
          })}
        </div>
      )}

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="p-10 text-center border border-dashed border-coffee-300 rounded-2xl bg-white space-y-3">
          <p className="text-base font-bold text-coffee-950">
            No products in this category yet
          </p>
          <Link
            href="/categories"
            className="inline-block px-4 py-2 rounded-xl bg-coffee-700 text-white text-xs font-semibold"
          >
            ← Back to Categories
          </Link>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-coffee-200">
          <p className="text-xs text-stone-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                href={`${basePath}?sort=${encodeURIComponent(sort)}&page=${page - 1}`}
                className="px-3.5 py-1.5 rounded-xl border border-coffee-300 bg-white text-xs font-semibold"
              >
                ← Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`${basePath}?sort=${encodeURIComponent(sort)}&page=${page + 1}`}
                className="px-3.5 py-1.5 rounded-xl border border-coffee-300 bg-white text-xs font-semibold"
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
