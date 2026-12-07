import { getSessionUser } from "@/lib/auth-helpers";
import {
  canUserReviewProduct,
  listProductReviews,
} from "@/lib/services/review.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const checkEligibility = searchParams.get("checkEligibility") === "1";

    if (!checkEligibility) {
      const reviews = await listProductReviews(id);
      return Response.json({ reviews });
    }

    const [user, reviews] = await Promise.all([
      getSessionUser(),
      listProductReviews(id),
    ]);

    const canReview = user ? await canUserReviewProduct(user.id, id) : false;
    const userReview = user
      ? reviews.find((r) => r.userId === user.id) ?? null
      : null;

    return Response.json({ reviews, canReview, userReview });
  } catch {
    return Response.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}
