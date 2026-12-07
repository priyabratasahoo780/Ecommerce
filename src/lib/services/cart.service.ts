import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  type CartClientItem,
} from "@/lib/cart-utils";

export {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  type CartClientItem,
};

let legacyCartIndexChecked = false;

async function ensureCartIndexClean() {
  if (legacyCartIndexChecked) return;
  try {
    const indexes = await Cart.collection.indexes();
    if (indexes.some((idx) => idx.name === "userId_1")) {
      await Cart.collection.dropIndex("userId_1");
    }
    legacyCartIndexChecked = true;
  } catch {
  }
}

export async function getUserCart(userId: string): Promise<CartClientItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId })
    .populate("items.product", "name price images stock isActive")
    .lean();

  if (!cart) return [];

  const result: CartClientItem[] = [];
  for (const item of cart.items) {
    const prod = item.product as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
      price: number;
      images: string[];
      stock: number;
      isActive: boolean;
    } | null;

    if (!prod || !prod.isActive || prod.stock <= 0) continue;

    result.push({
      productId: prod._id.toString(),
      name: prod.name,
      price: prod.price,
      image: prod.images?.[0] || "",
      variant: item.variant || "Standard",
      quantity: Math.min(Math.max(1, item.quantity), prod.stock),
      stock: prod.stock,
    });
  }

  return result;
}

export async function mergeOrSetUserCart(
  userId: string,
  incomingItems: Array<{ productId: string; variant?: string; quantity: number }>,
  mode: "merge" | "replace"
): Promise<CartClientItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();
  await ensureCartIndexClean();

  const validIds = incomingItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const existingCart = await Cart.findOne({ user: userId });

  const allIds = new Set<string>(validIds);
  if (mode === "merge" && existingCart) {
    for (const item of existingCart.items) {
      allIds.add(item.product.toString());
    }
  }

  const products = await Product.find({
    _id: { $in: Array.from(allIds) },
    isActive: true,
    stock: { $gt: 0 },
  })
    .select("name price images stock")
    .lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const mergedMap = new Map<
    string,
    { product: mongoose.Types.ObjectId; variant: string; quantity: number }
  >();

  if (mode === "merge" && existingCart) {
    for (const item of existingCart.items) {
      const pid = item.product.toString();
      const prod = productMap.get(pid);
      if (!prod) continue;
      const variant = item.variant || "Standard";
      const key = `${pid}::${variant}`;
      mergedMap.set(key, {
        product: prod._id as mongoose.Types.ObjectId,
        variant,
        quantity: Math.min(Math.max(1, item.quantity), prod.stock),
      });
    }
  }

  for (const item of incomingItems) {
    const prod = productMap.get(item.productId);
    if (!prod) continue;
    const variant = item.variant?.trim() || "Standard";
    const key = `${item.productId}::${variant}`;
    const prev = mergedMap.get(key);
    const nextQty = prev
      ? Math.min(prev.quantity + Math.max(1, item.quantity), prod.stock)
      : Math.min(Math.max(1, item.quantity), prod.stock);

    mergedMap.set(key, {
      product: prod._id as mongoose.Types.ObjectId,
      variant,
      quantity: nextQty,
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: Array.from(mergedMap.values()) } },
    { upsert: true }
  );

  return getUserCart(userId);
}

export async function clearUserCart(userId: string) {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
