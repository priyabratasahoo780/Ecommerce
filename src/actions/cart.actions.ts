"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import {
  clearUserCart,
  mergeOrSetUserCart,
  type CartClientItem,
} from "@/lib/services/cart.service";

export async function syncCartAction(
  localItems: Array<{ productId: string; variant?: string; quantity: number }>,
  mode: "merge" | "replace" = "merge"
): Promise<{ success: boolean; items: CartClientItem[]; message?: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, items: [], message: "Unauthorized" };
  }

  try {
    const items = await mergeOrSetUserCart(user.id, localItems, mode);
    return { success: true, items };
  } catch {
    return {
      success: false,
      items: [],
      message: "Failed to sync cart with server.",
    };
  }
}

export async function clearDbCartAction() {
  const user = await getSessionUser();
  if (!user) return { success: false };
  await clearUserCart(user.id);
  return { success: true };
}
