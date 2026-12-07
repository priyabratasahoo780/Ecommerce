import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { SafeProductImage } from "@/components/ui/safe-product-image";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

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
      
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-coffee-950 via-coffee-900 to-coffee-800 text-white p-5 sm:p-8 lg:p-10 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/15 px-3 py-1 rounded-full text-coffee-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              New Season Collection • {categories.length} Departments
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Discover everyday essentials, built for modern living.
            </h1>

            <p className="text-coffee-100/90 text-sm sm:text-base max-w-xl leading-relaxed">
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
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-coffee-200 focus:outline-none focus:ring-2 focus:ring-coffee-400 focus:bg-white/15"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-coffee-500 hover:bg-coffee-400 text-white text-sm font-semibold shadow-sm transition shrink-0"
              >
                Search Store
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="px-5 py-2.5 rounded-xl bg-white text-coffee-950 hover:bg-coffee-100 text-sm font-semibold transition shadow-xs"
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
                className="block rounded-2xl bg-white text-coffee-950 p-5 shadow-xl hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-coffee-100 text-coffee-800 font-semibold">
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

                <div className="aspect-[4/3] rounded-xl bg-coffee-50 overflow-hidden mb-4">
                  <SafeProductImage
                    src={spotlight.images[0] || DEFAULT_PRODUCT_IMAGE}
                    alt={spotlight.name}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>

                <h2 className="text-base font-bold text-coffee-950 line-clamp-1">
                  {spotlight.name}
                </h2>
                <p className="text-xs text-stone-500 line-clamp-2 mt-1">
                  {spotlight.description}
                </p>

                <div className="mt-4 pt-3 border-t border-coffee-100 flex items-center justify-between">
                  <span className="text-lg font-extrabold text-coffee-950">
                    ${spotlight.price.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-coffee-700">
                    View Product →
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="flex items-center gap-3.5 rounded-2xl border border-coffee-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            🚚
          </div>
          <div>
            <p className="text-sm font-bold text-coffee-950">Free Shipping</p>
            <p className="text-xs text-stone-500">On orders over $50</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-coffee-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-coffee-100 text-coffee-700 flex items-center justify-center font-bold shrink-0">
            💵
          </div>
          <div>
            <p className="text-sm font-bold text-coffee-950">Cash on Delivery</p>
            <p className="text-xs text-stone-500">Pay safely at your doorstep</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-coffee-200/80 bg-white px-4 py-3.5 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-coffee-100 text-coffee-700 flex items-center justify-center font-bold shrink-0">
            ★
          </div>
          <div>
            <p className="text-sm font-bold text-coffee-950">Verified Reviews</p>
            <p className="text-xs text-stone-500">Ratings from real buyers</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-coffee-950">Shop by Category</h2>
            <p className="text-sm text-stone-500">
              Explore curated departments across our catalog
            </p>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-coffee-700 hover:underline shrink-0"
          >
            View All ({categories.length}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topCategories.map((cat) => (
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
      </section>

      {featuredProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-coffee-950">Featured Picks</h2>
              <p className="text-sm text-stone-500">
                Handpicked favorites across top categories
              </p>
            </div>
            <Link
              href="/products?sort=rating_desc"
              className="text-xs font-semibold text-coffee-700 hover:underline shrink-0"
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
            <h2 className="text-xl font-bold text-coffee-950">New Arrivals</h2>
            <p className="text-sm text-stone-500">
              Latest additions to our catalog
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs font-semibold text-coffee-700 hover:underline shrink-0"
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
