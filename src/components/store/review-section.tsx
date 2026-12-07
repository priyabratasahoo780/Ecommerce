import { listProductReviews } from "@/lib/services/review.service";
import { ReviewEligibilityBox } from "@/components/store/review-eligibility-box";

export default async function ReviewSection({
  productId,
  averageRating,
  numReviews,
}: {
  productId: string;
  averageRating: number;
  numReviews: number;
}) {
  const reviews = await listProductReviews(productId);

  return (
    <section className="space-y-5 pt-6 border-t border-coffee-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-coffee-950">
            Customer Reviews ({numReviews})
          </h2>
          <p className="text-sm text-stone-500">
            Average rating:{" "}
            <span className="font-bold text-amber-600">
              ★ {averageRating.toFixed(1)} / 5
            </span>
          </p>
        </div>
      </div>

      <ReviewEligibilityBox productId={productId} />

      {reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="p-4 rounded-2xl border border-coffee-200 bg-white space-y-2 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-coffee-950">
                    {review.userName}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Verified Purchase
                  </span>
                </div>
                <span className="text-xs font-bold text-amber-600">
                  ★ {review.rating}/5
                </span>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                {review.comment}
              </p>
              <p className="text-[11px] text-stone-400">
                {new Date(review.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-stone-500 italic">
          No customer reviews yet for this product.
        </p>
      )}
    </section>
  );
}
