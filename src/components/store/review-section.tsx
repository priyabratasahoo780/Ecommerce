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
          <p className="text-sm text-stone-500 flex items-center gap-2 mt-0.5">
            <span>Average rating:</span>
            <span
              className="inline-flex items-center gap-0.5 text-amber-500"
              aria-label={`Average rating ${averageRating.toFixed(1)} out of 5`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={
                    star <= Math.round(averageRating)
                      ? "text-amber-500"
                      : "text-coffee-200"
                  }
                >
                  ★
                </span>
              ))}
            </span>
            <span className="font-bold text-amber-600 tabular-nums">
              {averageRating.toFixed(1)} / 5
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
                <span
                  className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500"
                  aria-label={`Rated ${review.rating} out of 5`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={
                        star <= review.rating
                          ? "text-amber-500"
                          : "text-coffee-200"
                      }
                    >
                      ★
                    </span>
                  ))}
                  <span className="ml-1 text-amber-700 tabular-nums">
                    {review.rating}/5
                  </span>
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
