import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";
import { DEFAULT_PRODUCT_IMAGE, getCategoryAccent } from "@/lib/format";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredRes, newestRes, categories] = await Promise.all([
    listProducts({ featuredOnly: true, sort: "rating_desc", limit: 4 }).catch(() => ({
      products: [],
      total: 0,
      page: 1,
      totalPages: 1,
    })),
    listProducts({ sort: "newest", limit: 6 }).catch(() => ({
      products: [],
      total: 0,
      page: 1,
      totalPages: 1,
    })),
    getCategoryTree().catch(() => []),
  ]);

  const featuredProducts = featuredRes.products;
  const newArrivals = newestRes.products;
  const topCategories = categories.slice(0, 8);
  const spotlight = featuredProducts[0] || newArrivals[0];

  return (
    <div className="space-y-12">
      
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white p-5 sm:p-8 lg:p-10 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/15 px-3 py-1 rounded-full text-blue-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              New Season Collection • {categories.length} Departments
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Discover everyday essentials, built for modern living.
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Shop curated electronics, apparel, fitness, and home essentials with verified buyer reviews, instant wishlist saving, and Cash on Delivery checkout.
            </p>

            <form
              action="/products"
              method="GET"
              className="flex flex-col sm:flex-row gap-2.5 max-w-lg pt-1"
            >
              <input
                type="text"
                name="search"
                placeholder="Search products, brands, categories..."
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/15"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-sm font-semibold shadow-sm transition shrink-0"
              >
                Search Store
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition shadow-xs"
              >
                Shop All Products →
              </Link>
              <Link
                href="/categories"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          {spotlight && (
            <div className="lg:col-span-5">
              <Link
                href={`/products/${spotlight.id}`}
                className="block rounded-2xl bg-white text-slate-900 p-5 shadow-xl hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                    Featured Spotlight
                  </span>
                  {spotlight.numReviews > 0 ? (
                    <span className="font-semibold text-amber-600 tabular-nums">
                      ★ {spotlight.rating.toFixed(1)} ({spotlight.numReviews})
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                      New Arrival
                    </span>
                  )}
                </div>

                <div className="aspect-[4/3] rounded-xl bg-slate-50 overflow-hidden mb-4">
                  
                  <img
                    src={spotlight.images[0] || DEFAULT_PRODUCT_IMAGE}
                    alt={spotlight.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <h2 className="text-base font-bold text-slate-900 line-clamp-1">
                  {spotlight.name}
                </h2>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                  {spotlight.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-lg font-extrabold text-slate-900">
                    ${spotlight.price.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-blue-600">
                    View Product →
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            🚚
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Free Shipping</p>
            <p className="text-xs text-slate-500">On orders over $50</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
            💵
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Cash on Delivery</p>
            <p className="text-xs text-slate-500">Pay safely at your doorstep</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
            ★
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Verified Reviews</p>
            <p className="text-xs text-slate-500">Ratings from real buyers</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500">
              Explore curated departments across our catalog
            </p>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
          >
            View All ({categories.length}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {topCategories.map((cat, idx) => {
            const accent = getCategoryAccent(idx);

            return (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="group p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-extrabold shrink-0 ${accent}`}
                  >
                    {cat.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 truncate transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {cat.count} products
                    </p>
                  </div>
                </div>
                <span className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all text-sm shrink-0">
                  →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Featured Picks</h2>
              <p className="text-sm text-slate-500">
                Handpicked favorites across top categories
              </p>
            </div>
            <Link
              href="/products?sort=rating_desc"
              className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
            >
              See All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">New Arrivals</h2>
            <p className="text-sm text-slate-500">
              Latest additions to our catalog
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
          >
            Browse All →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
