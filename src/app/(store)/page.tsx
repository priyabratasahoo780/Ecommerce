import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { StoreHighlights } from "@/components/store/store-highlights";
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
      <section className="relative overflow-hidden rounded-3xl bg-[#131921] text-white p-5 sm:p-8 lg:p-10 shadow-lg">
        <img
          src="/images/hero-bg.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#131921]/92 via-[#131921]/65 to-[#232F3E]/35"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/20 px-3 py-1 rounded-full text-slate-100">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E69F00]" />
              New Season Collection • {categories.length} Departments
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Discover everyday essentials, built for modern living.
            </h1>

            <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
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
                className="flex-1 rounded-xl bg-white/12 border border-white/25 px-4 py-3 text-sm text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#E69F00] focus:bg-white/18"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-[#E69F00] hover:bg-[#F59E0B] text-[#131921] text-sm font-bold shadow-sm transition shrink-0 cursor-pointer"
              >
                Search Store
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="px-5 py-2.5 rounded-xl bg-white text-[#131921] hover:bg-slate-100 text-sm font-semibold transition shadow-xs"
              >
                Shop All Products →
              </Link>
              <Link
                href="/categories"
                className="px-5 py-2.5 rounded-xl bg-[#232F3E]/85 hover:bg-[#37475A] border border-white/20 text-white text-sm font-semibold transition"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          {spotlight && (
            <div className="lg:col-span-5">
              <Link
                href={`/products/${spotlight.id}`}
                className="group block rounded-2xl bg-white border border-[#D5D9D9] text-[#0F1111] p-5 shadow-xl hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E69F00]/15 border border-[#E69F00]/40 text-[#B45309] font-bold">
                    Featured Spotlight
                  </span>
                  {spotlight.numReviews > 0 ? (
                    <span className="font-semibold text-[#E69F00] tabular-nums">
                      ★ {spotlight.rating.toFixed(1)} ({spotlight.numReviews})
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-[#E69F00]/15 text-[#B45309] border border-[#E69F00]/30 font-semibold">
                      New Arrival
                    </span>
                  )}
                </div>

                <div className="aspect-[4/3] rounded-xl bg-[#F3F4F6] border border-[#D5D9D9]/70 overflow-hidden mb-4">
                  <SafeProductImage
                    src={spotlight.images[0] || DEFAULT_PRODUCT_IMAGE}
                    alt={spotlight.name}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>

                <h2 className="text-base font-bold text-[#0F1111] line-clamp-1">
                  {spotlight.name}
                </h2>
                <p className="text-xs text-stone-500 line-clamp-2 mt-1">
                  {spotlight.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[#D5D9D9] flex items-center justify-between">
                  <span className="text-lg font-extrabold text-[#0F1111]">
                    ${spotlight.price.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-[#007185] group-hover:text-[#C7511F] transition-colors">
                    View Product →
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      <StoreHighlights variant="home" />

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0F1111]">Shop by Category</h2>
            <p className="text-sm text-stone-500">
              Explore curated departments across our catalog
            </p>
          </div>
          <Link
            href="/categories"
            className="text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline shrink-0 transition-colors"
          >
            View All ({categories.length}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topCategories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-[#D5D9D9] bg-white p-2 shadow-xs hover:border-[#E69F00] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F4F6]">
                <SafeProductImage
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#131921]/90 via-[#131921]/45 to-transparent p-3.5 pt-10 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-200 mt-0.5 tabular-nums">
                      {cat.count} product{cat.count === 1 ? "" : "s"}
                    </p>
                  </div>

                  <span className="w-8 h-8 rounded-full bg-[#E69F00] text-[#131921] group-hover:bg-[#F59E0B] flex items-center justify-center text-sm font-extrabold shadow-xs shrink-0 transition-colors">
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
              <h2 className="text-xl font-bold text-[#0F1111]">Featured Picks</h2>
              <p className="text-sm text-stone-500">
                Handpicked favorites across top categories
              </p>
            </div>
            <Link
              href="/products?sort=rating_desc"
              className="text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline shrink-0 transition-colors"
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
            <h2 className="text-xl font-bold text-[#0F1111]">New Arrivals</h2>
            <p className="text-sm text-stone-500">
              Latest additions to our catalog
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline shrink-0 transition-colors"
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
