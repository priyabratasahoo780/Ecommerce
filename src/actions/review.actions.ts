"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  deleteReviewByActor,
  upsertUserReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/order.schema";

export interface ReviewActionResult {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export async function submitReviewAction(params: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<ReviewActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to leave a review." };
  }

  const parsed = reviewSchema.safeParse({
    rating: params.rating,
    comment: params.comment,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await upsertUserReview({
      userId: user.id,
      productId: params.productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!res.ok) {
      return { success: false, message: res.error };
    }

    revalidatePath(`/products/${params.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review saved successfully!" };
  } catch {
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<ReviewActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const res = await deleteReviewByActor(
      reviewId,
      user.id,
      user.role === "ADMIN"
    );
    if (!res.ok) {
      return { success: false, message: res.error };
    }

    const pid = productId || res.productId;
    if (pid) {
      revalidatePath(`/products/${pid}`);
    }
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review deleted." };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
