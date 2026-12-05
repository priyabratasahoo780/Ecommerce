"use client";

import { useRouter } from "next/navigation";

export default function BackButton({ label = "← Back" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-xs font-semibold rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition"
    >
      {label}
    </button>
  );
}
