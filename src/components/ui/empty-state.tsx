import React from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="p-10 rounded-2xl border border-dashed border-coffee-300 bg-white text-center space-y-3">
      <h2 className="text-lg font-bold text-coffee-950">{title}</h2>
      <p className="text-sm text-stone-500">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-block px-5 py-2.5 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-semibold transition"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
