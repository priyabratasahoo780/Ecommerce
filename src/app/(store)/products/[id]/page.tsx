import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/store/back-button";
import { ProductGallery } from "@/components/store/product-gallery";
import ProductPurchasePanel from "@/components/store/product-purchase-panel";
import { StoreHighlights } from "@/components/store/store-highlights";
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="order-2 lg:order-1 lg:col-span-5 space-y-5 bg-white border border-coffee-200/90 rounded-3xl p-6 sm:p-7 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-stone-400">
              <Link
                href={`/categories/${encodeURIComponent(product.category)}`}
                className="hover:text-coffee-700 transition"
              >
                {product.category}
              </Link>
              <span>·</span>
              <span className="text-stone-500">{product.brand}</span>
            </div>

            <span className="text-2xl sm:text-[28px] font-extrabold text-coffee-950 tabular-nums leading-none shrink-0">
              ${product.price.toFixed(2)}
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-coffee-950 leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-coffee-800">
                <span className="text-amber-500">★</span>
                {product.rating.toFixed(1)}
                <span className="font-medium text-stone-400">
                  ({product.numReviews})
                </span>
              </span>
              <span className="text-stone-300">·</span>
              <span
                className={`font-semibold ${
                  product.stock > 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} in stock`
                  : "Out of Stock"}
              </span>
              <span className="text-stone-300">·</span>
              <Link
                href={`/categories/${encodeURIComponent(product.category)}/${encodeURIComponent(product.subCategory)}`}
                className="font-medium text-stone-500 hover:text-coffee-800 capitalize transition"
              >
                {product.subCategory}
              </Link>
            </div>

            <p className="text-sm text-stone-600 leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          <ProductPurchasePanel
            productId={product.id}
            name={product.name}
            price={product.price}
            image={mainImage}
            stock={product.stock}
            variants={product.variants}
          />
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-24">
          <ProductGallery
            images={product.images}
            name={product.name}
            stock={product.stock}
          />
        </div>
      </div>

      <StoreHighlights variant="compact" />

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
