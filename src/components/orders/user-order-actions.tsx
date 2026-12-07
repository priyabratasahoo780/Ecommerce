"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedTransitions,
  type OrderStatus,
} from "@/lib/order-status";

export default function UserOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const transitions = getAllowedTransitions(currentStatus, "USER", deliveredAt);

  const [activeTarget, setActiveTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (transitions.length === 0) {
    return null;
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTarget) return;
    setError(null);
    setPending(true);

    const res = await updateOrderStatusAction({
      orderId,
      targetStatus: activeTarget,
      note: reason,
    });
    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setActiveTarget(null);
    setReason("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {transitions.map((rule) => (
          <button
            key={rule.to}
            type="button"
            onClick={() => {
              setActiveTarget(rule.to);
              setError(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              rule.to === "CANCELLED"
                ? "border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700"
                : "border border-purple-200 bg-purple-50 hover:bg-purple-600 hover:text-white text-purple-700"
            }`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {activeTarget && (
        <form
          onSubmit={handleConfirm}
          className="p-4 rounded-2xl border border-coffee-200 bg-coffee-50 space-y-3"
        >
          <p className="text-xs font-bold text-coffee-950">
            Confirm {activeTarget === "CANCELLED" ? "Cancellation" : "Return Request"}
          </p>

          {error && (
            <p id="order-action-error" role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="order-action-reason"
              className="block text-xs font-semibold text-coffee-800 mb-1"
            >
              Reason (required)
            </label>
            <input
              id="order-action-reason"
              type="text"
              required
              minLength={3}
              aria-describedby={error ? "order-action-error" : undefined}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                activeTarget === "CANCELLED"
                  ? "Why are you cancelling this order?"
                  : "Why are you returning this item?"
              }
              className="w-full rounded-xl border border-coffee-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={pending}
              className="px-4 py-1.5 rounded-xl bg-coffee-950 hover:bg-coffee-900 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {pending ? "Submitting..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTarget(null);
                setReason("");
              }}
              className="px-4 py-1.5 rounded-xl border border-coffee-300 bg-white text-xs font-semibold text-coffee-800 cursor-pointer"
            >
              Close
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
