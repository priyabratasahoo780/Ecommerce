import Link from "next/link";
import { CategoriesDirectory } from "@/components/store/categories-directory";
import { getCategoryTree } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategoryTree().catch(() => []);
  const totalProducts = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Categories
          </h1>
          <p className="text-sm text-slate-500">
            Explore {categories.length} departments and {totalProducts} curated
            products.
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          View all products →
        </Link>
      </div>

      <CategoriesDirectory categories={categories} />
    </div>
  );
}
