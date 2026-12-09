"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteReviewAction,
  submitReviewAction,
} from "@/actions/review.actions";
import { reviewSchema } from "@/lib/validations/order.schema";

interface ReviewFormProps {
  productId: string;
  existingReview?: {
    id: string;
    rating: number;
    comment: string;
  } | null;
  onChanged?: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export default function ReviewForm({
  productId,
  existingReview,
  onChanged,
}: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message || "Please enter a valid review."
      );
      return;
    }

    setPending(true);
    const res = await submitReviewAction({
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setSuccess(res.message);
    onChanged?.();
    router.refresh();
  }

  async function handleDelete() {
    if (!existingReview) return;
    setPending(true);
    const res = await deleteReviewAction(existingReview.id, productId);
    setPending(false);
    if (!res.success) {
      setError(res.message);
      return;
    }
    setComment("");
    setRating(5);
    setSuccess("Your review was deleted.");
    onChanged?.();
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-2xl border border-coffee-200 bg-coffee-50/70 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-coffee-950">
          {existingReview ? "Edit Your Review" : "Write a Verified Buyer Review"}
        </h3>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Verified Purchase Eligible
        </span>
      </div>

      {error && (
        <div
          id="review-form-error"
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
        >
          {success}
        </div>
      )}

      <div>
        <span
          id="review-rating-label"
          className="block text-xs font-semibold text-coffee-800 mb-1.5"
        >
          Your Rating
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="radiogroup"
            aria-labelledby="review-rating-label"
            className="inline-flex items-center gap-1 rounded-xl border border-coffee-200 bg-white px-2.5 py-1.5 shadow-2xs"
            onMouseLeave={() => setHoverRating(null)}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const activeValue = hoverRating ?? rating;
              const filled = star <= activeValue;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} star${star > 1 ? "s" : ""} — ${RATING_LABELS[star]}`}
                  disabled={pending}
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() => setRating(star)}
                  className={`text-xl leading-none px-0.5 transition-transform cursor-pointer hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-coffee-700/40 rounded ${
                    filled ? "text-amber-500" : "text-coffee-200"
                  }`}
                >
                  ★
                </button>
              );
            })}
          </div>
          <span className="text-xs font-semibold text-coffee-900">
            {(hoverRating ?? rating)}/5 · {RATING_LABELS[hoverRating ?? rating]}
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-xs font-semibold text-coffee-800 mb-1"
        >
          Review Comment
        </label>
        <textarea
          id="review-comment"
          rows={3}
          required
          aria-describedby={error ? "review-form-error" : undefined}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={pending}
          placeholder="Share your experience with this product..."
          className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2 text-sm text-coffee-950 focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold transition disabled:opacity-60 cursor-pointer"
        >
          {pending
            ? "Saving..."
            : existingReview
            ? "Update Review"
            : "Submit Review"}
        </button>

        {existingReview && (
          <button
            type="button"
            disabled={pending}
            onClick={() => void handleDelete()}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 text-xs font-semibold transition cursor-pointer"
          >
            Delete Review
          </button>
        )}
      </div>
    </form>
  );
}
