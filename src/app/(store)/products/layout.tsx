import React, { Suspense } from "react";
import CollapsibleSidebar from "@/components/store/collapsible-sidebar";
import { ProductFiltersSidebar } from "@/components/store/product-filters-sidebar";
import { getStoreFilterFacets } from "@/lib/services/product.service";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories, subCategories, brands } = await getStoreFilterFacets().catch(
    () => ({
      categories: [],
      subCategories: [],
      brands: [],
    })
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-3 lg:sticky lg:top-20">
        <CollapsibleSidebar title="Filters & Categories">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-coffee-200 bg-white p-5 space-y-4 animate-pulse">
                <div className="h-4 w-28 bg-coffee-200 rounded" />
                <div className="h-9 bg-coffee-100 rounded-xl" />
                <div className="h-9 bg-coffee-100 rounded-xl" />
                <div className="h-9 bg-coffee-100 rounded-xl" />
              </div>
            }
          >
            <ProductFiltersSidebar
              categories={categories}
              subCategories={subCategories}
              brands={brands}
            />
          </Suspense>
        </CollapsibleSidebar>
      </aside>

      <div className="lg:col-span-9 min-w-0">{children}</div>
    </div>
  );
}
