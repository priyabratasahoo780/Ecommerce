"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import ReviewForm from "@/components/store/review-form";

interface ReviewEligibilityBoxProps {
  productId: string;
}

interface ExistingReview {
  id: string;
  rating: number;
  comment: string;
}

export function ReviewEligibilityBox({ productId }: ReviewEligibilityBoxProps) {
  const { status } = useSession();
  const [state, setState] = useState<{
    loading: boolean;
    canReview: boolean;
    userReview: ExistingReview | null;
  }>({
    loading: false,
    canReview: false,
    userReview: null,
  });

  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;

    async function check() {
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productId)}/reviews?checkEligibility=1`,
          { cache: "no-store" }
        );
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          canReview?: boolean;
          userReview?: ExistingReview | null;
        };
        if (active) {
          setState({
            loading: false,
            canReview: Boolean(data.canReview),
            userReview: data.userReview ?? null,
          });
        }
      } catch {
        if (active) {
          setState({ loading: false, canReview: false, userReview: null });
        }
      }
    }

    void check();
    return () => {
      active = false;
    };
  }, [productId, status, refreshTick]);

  if (status === "authenticated" && state.canReview) {
    return (
      <ReviewForm
        key={`${state.userReview?.id ?? "new"}-${state.userReview?.rating ?? 5}-${state.userReview?.comment ?? ""}`}
        productId={productId}
        existingReview={state.userReview}
        onChanged={() => setRefreshTick((t) => t + 1)}
      />
    );
  }

  return (
    <div className="p-4 rounded-xl border border-coffee-200 bg-coffee-50 text-xs text-stone-600">
      {status === "authenticated"
        ? "Reviews are limited to verified buyers who have a delivered order containing this product."
        : "Sign in with an account that has received this product to write a verified buyer review."}
    </div>
  );
}
