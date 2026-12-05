"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/actions/product.actions";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete or archive "${productName}"?`)) return;
    setBusy(true);
    await deleteProductAction(productId);
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void handleDelete()}
      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 text-[11px] font-semibold transition cursor-pointer disabled:opacity-50"
    >
      {busy ? "..." : "Delete"}
    </button>
  );
}
