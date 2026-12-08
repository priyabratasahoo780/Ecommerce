"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedTransitions,
  type OrderStatus,
} from "@/lib/order-status";

export default function AdminOrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const transitions = getAllowedTransitions(currentStatus, "ADMIN");

  const [selectedRule, setSelectedRule] = useState<{
    to: OrderStatus;
    label: string;
    requiresReason: boolean;
  } | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (transitions.length === 0) {
    return (
      <p className="text-xs text-slate-500 italic">
        This order is in a terminal status ({currentStatus}) — no further actions available.
      </p>
    );
  }

  async function submitTransition(targetStatus: OrderStatus, reasonText?: string) {
    setError(null);
    setPending(true);
    const res = await updateOrderStatusAction({
      orderId,
      targetStatus,
      note: reasonText,
    });
    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setSelectedRule(null);
    setNote("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          id="admin-order-action-error"
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {transitions.map((rule) => {
          const destructive =
            rule.to === "REJECTED" ||
            rule.to === "CANCELLED" ||
            rule.to === "RETURN_REJECTED";
          return (
            <button
              key={rule.to}
              type="button"
              disabled={pending}
              onClick={() => {
                if (rule.requiresReason) {
                  setSelectedRule(rule);
                  setError(null);
                } else {
                  void submitTransition(rule.to);
                }
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                destructive
                  ? "border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700"
                  : "bg-orange-500 hover:bg-orange-600 text-white"
              }`}
            >
              {rule.label}
            </button>
          );
        })}
      </div>

      {selectedRule && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitTransition(selectedRule.to, note);
          }}
          className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
        >
          <p className="text-xs font-bold text-slate-900">
            Confirm: {selectedRule.label}
          </p>
          <div>
            <label
              htmlFor="admin-status-note"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Reason / Note (required)
            </label>
            <input
              id="admin-status-note"
              type="text"
              required
              minLength={3}
              aria-describedby={error ? "admin-order-action-error" : undefined}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter reason for this status change..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {pending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRule(null);
                setNote("");
              }}
              className="px-4 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
