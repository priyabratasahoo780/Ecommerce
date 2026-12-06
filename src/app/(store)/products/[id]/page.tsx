import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/store/back-button";
import { ProductGallery } from "@/components/store/product-gallery";
import ProductPurchasePanel from "@/components/store/product-purchase-panel";
import ReviewSection from "@/components/store/review-section";
import RelatedProductsSection from "@/components/store/related-products-section";
import {
  getProductByIdOrSlug,
  listProducts,
} from "@/lib/services/product.service";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 12, sort: "newest" });
    return products.map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || DEFAULT_PRODUCT_IMAGE;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 min-w-0">
          <Link href="/products" className="text-coffee-700 hover:underline font-medium">
            Products
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(product.category)}`}
            className="text-coffee-700 hover:underline font-medium"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-coffee-800 font-semibold truncate max-w-[140px] sm:max-w-[260px]">
            {product.name}
          </span>
        </div>

        <BackButton label="← Back" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-6 md:sticky md:top-24">
          <ProductGallery
            images={product.images}
            name={product.name}
            stock={product.stock}
          />
        </div>

        <div className="md:col-span-6 space-y-5 bg-white border border-coffee-200/80 rounded-2xl p-6 shadow-xs">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/categories/${encodeURIComponent(product.category)}`}
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-coffee-100 text-coffee-800 border border-coffee-200"
              >
                {product.category}
              </Link>
              <Link
                href={`/categories/${encodeURIComponent(product.category)}/${encodeURIComponent(product.subCategory)}`}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-coffee-100 text-coffee-800"
              >
                {product.subCategory}
              </Link>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-coffee-100 text-coffee-800">
                {product.brand}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                ★ {product.rating.toFixed(1)} ({product.numReviews} review
                {product.numReviews === 1 ? "" : "s"})
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-coffee-950">
              {product.name}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-coffee-50 border border-coffee-200 flex flex-wrap items-center justify-between gap-3">
            <span className="text-3xl font-extrabold text-coffee-950">
              ${product.price.toFixed(2)}
            </span>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                product.stock > 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              {product.stock > 0
                ? `In Stock (${product.stock} left)`
                : "Out of Stock"}
            </span>
          </div>

          <ProductPurchasePanel
            productId={product.id}
            name={product.name}
            price={product.price}
            image={mainImage}
            stock={product.stock}
            variants={product.variants}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-coffee-200 bg-coffee-50/70 px-3 py-2.5">
              <span className="text-emerald-600 text-base shrink-0">✓</span>
              <div>
                <p className="text-xs font-bold text-coffee-950">Free Shipping</p>
                <p className="text-[11px] text-stone-500">Orders over $50</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-coffee-200 bg-coffee-50/70 px-3 py-2.5">
              <span className="text-coffee-700 text-base shrink-0">💵</span>
              <div>
                <p className="text-xs font-bold text-coffee-950">Cash on Delivery</p>
                <p className="text-[11px] text-stone-500">Pay at your door</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-coffee-200 bg-coffee-50/70 px-3 py-2.5">
              <span className="text-coffee-700 text-base shrink-0">↺</span>
              <div>
                <p className="text-xs font-bold text-coffee-950">Easy Returns</p>
                <p className="text-[11px] text-stone-500">On delivered items</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="p-6 rounded-2xl border border-coffee-200 bg-white text-sm text-stone-500">
            Loading verified customer reviews...
          </div>
        }
      >
        <ReviewSection
          productId={product.id}
          averageRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="p-6 rounded-2xl border border-coffee-200 bg-white text-sm text-stone-500">
            Loading related products...
          </div>
        }
      >
        <RelatedProductsSection
          productId={product.id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
