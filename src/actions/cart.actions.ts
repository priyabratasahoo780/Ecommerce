"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import {
  clearUserCart,
  mergeOrSetUserCart,
  type CartClientItem,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";

export async function syncCartAction(
  localItems: Array<{ productId: string; variant?: string; quantity: number }>,
  mode: "merge" | "replace" = "merge"
): Promise<{ success: boolean; items: CartClientItem[]; message?: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, items: [], message: "Unauthorized" };
  }

  const parsed = cartSyncSchema.safeParse({ items: localItems, mode });
  if (!parsed.success) {
    return {
      success: false,
      items: [],
      message: "Invalid cart items payload.",
    };
  }

  try {
    const items = await mergeOrSetUserCart(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );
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
  try {
    await clearUserCart(user.id);
    return { success: true };
  } catch {
    return { success: false, message: "Failed to clear cart." };
  }
}
