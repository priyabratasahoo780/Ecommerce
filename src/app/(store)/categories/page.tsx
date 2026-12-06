import Link from "next/link";
import { CategoriesDirectory } from "@/components/store/categories-directory";
import { getCategoryTree } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategoryTree().catch(() => []);
  const totalProducts = categories.reduce((sum, c) => sum + c.count, 0);
  const topHighlight = categories
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-coffee-950 text-white p-6 sm:p-9 shadow-lg">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02]"
          style={{ backgroundImage: "url('/images/categories-hero-bg.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-coffee-950/92 via-coffee-900/78 to-coffee-950/55"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/15 px-3 py-1 rounded-full text-coffee-200">
              <span className="w-1.5 h-1.5 rounded-full bg-coffee-300" />
              Curated Store Directory
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Product Categories
            </h1>
            <p className="text-sm sm:text-base text-coffee-100/90 leading-relaxed">
              Explore {categories.length} departments and {totalProducts} handpicked products — roasted and organized for effortless discovery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{categories.length}</p>
              <p className="text-[11px] text-coffee-200">Departments</p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{totalProducts}</p>
              <p className="text-[11px] text-coffee-200">Products</p>
            </div>
            <Link
              href="/products"
              className="px-5 py-3 rounded-xl bg-coffee-500 hover:bg-coffee-400 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              View All Products →
            </Link>
          </div>
        </div>

        {topHighlight.length > 0 && (
          <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-coffee-200 mr-1">
              Popular:
            </span>
            {topHighlight.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-coffee-50 transition"
              >
                {cat.name} ({cat.count})
              </Link>
            ))}
          </div>
        )}
      </section>

      <CategoriesDirectory categories={categories} />
    </div>
  );
}
