"use client";

import { signOut } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function AdminLogoutButton() {
  const clearCart = useCartStore((s) => s.clearCart);

  async function handleLogout() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("novamart-synced-user");
    }
    clearCart();
    await signOut({ callbackUrl: "/login" });
  }

  return (
    <button
      type="button"
      onClick={() => void handleLogout()}
      className="w-full py-2 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-300 hover:bg-rose-600 hover:text-white text-xs font-semibold transition cursor-pointer"
    >
      Sign Out
    </button>
  );
}
