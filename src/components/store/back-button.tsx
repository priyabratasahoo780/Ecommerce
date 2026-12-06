"use client";

import { useRouter } from "next/navigation";

export default function BackButton({ label = "← Back" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-coffee-300 text-xs font-semibold rounded-lg text-coffee-800 bg-white hover:bg-coffee-50 transition"
    >
      {label}
    </button>
  );
}
