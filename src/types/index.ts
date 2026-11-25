export type UserRole = "USER" | "ADMIN";

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

export type { ProductDTO } from "@/lib/services/product.service";
export type { SerializedOrder } from "@/lib/services/order.service";
export type { SerializedReview } from "@/lib/services/review.service";
export type { CartClientItem } from "@/lib/cart-utils";
