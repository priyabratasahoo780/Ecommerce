import Link from "next/link";
import ProductCard from "@/components/store/product-card";
import { getRelatedProducts } from "@/lib/services/product.service";

export default async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="space-y-5 pt-8 border-t border-coffee-200/80">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-coffee-700">
            More in {category}
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-coffee-950 mt-0.5">
            Related Products
          </h2>
        </div>

        <Link
          href={`/categories/${encodeURIComponent(category)}`}
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl border border-coffee-200 bg-white hover:bg-coffee-100 text-xs font-semibold text-coffee-800 transition"
        >
          Browse {category} →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {related.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
