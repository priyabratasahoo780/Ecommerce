import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";

export interface SerializedReview {
  id: string;
  productId: string;
  productName?: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  const objId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: objId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating
    ? Math.round(stats[0].avgRating * 10) / 10
    : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating: avg, numReviews: count },
  });
}

export async function listProductReviews(
  productId: string
): Promise<SerializedReview[]> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];

  const docs = await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => {
    const u = d.user as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
    } | null;
    return {
      id: d._id.toString(),
      productId: d.product.toString(),
      userId: u?._id?.toString() || "",
      userName: u?.name || "Verified Buyer",
      rating: d.rating,
      comment: d.comment,
      createdAt: new Date(d.createdAt ?? Date.now()).toISOString(),
    };
  });
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectToDatabase();
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  return Boolean(deliveredOrder);
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}) {
  await connectToDatabase();
  const { userId, productId, rating, comment } = params;

  const eligible = await canUserReviewProduct(userId, productId);
  if (!eligible) {
    return {
      ok: false as const,
      error: "Only customers who received this product can leave a review.",
    };
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating, comment } },
    { upsert: true }
  );

  await recalculateProductRating(productId);
  return { ok: true as const };
}

export async function deleteReviewByActor(
  reviewId: string,
  actorId: string,
  isAdmin: boolean
) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false as const, error: "Review not found." };
  }

  const filter: Record<string, unknown> = { _id: reviewId };
  if (!isAdmin) {
    filter.user = actorId;
  }

  const deleted = await Review.findOneAndDelete(filter);
  if (!deleted) {
    return { ok: false as const, error: "Review not found or unauthorized." };
  }

  await recalculateProductRating(deleted.product.toString());
  return { ok: true as const, productId: deleted.product.toString() };
}

export async function listAllReviewsForAdmin() {
  await connectToDatabase();
  const docs = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return docs.map((d) => {
    const u = d.user as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
    } | null;
    const p = d.product as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
    } | null;

    return {
      id: d._id.toString(),
      productId: p?._id?.toString() || "",
      productName: p?.name || "Deleted Product",
      userId: u?._id?.toString() || "",
      userName: u?.name || "Customer",
      rating: d.rating,
      comment: d.comment,
      createdAt: new Date(d.createdAt ?? Date.now()).toISOString(),
    };
  });
}
