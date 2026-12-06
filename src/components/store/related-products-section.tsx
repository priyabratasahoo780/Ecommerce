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
    <section className="space-y-4 pt-6 border-t border-coffee-200">
      <h2 className="text-xl font-bold text-coffee-950">Related Products</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {related.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
