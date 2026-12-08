import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAllReviewsForAdmin } from "@/lib/services/review.service";
import AdminDeleteReviewButton from "@/components/admin/delete-review-button";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdmin("/admin/reviews");
  const reviews = await listAllReviewsForAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">
          Moderate verified buyer reviews across products ({reviews.length}).
        </p>
      </div>

      <div className="rounded-2xl border border-orange-200/80 bg-white overflow-hidden shadow-2xs">
        {reviews.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No reviews submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="bg-orange-50/70 border-b border-orange-200/80 text-stone-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Comment</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <Link
                        href={`/products/${r.productId}`}
                        className="hover:text-orange-600 hover:underline"
                      >
                        {r.productName}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{r.userName}</td>
                    <td className="py-3 px-4 font-bold text-amber-600">
                      ★ {r.rating}/5
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-md">
                      {r.comment}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <AdminDeleteReviewButton
                        reviewId={r.id}
                        productId={r.productId}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
