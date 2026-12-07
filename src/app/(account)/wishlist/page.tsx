import { requireUser } from "@/lib/auth-helpers";
import WishlistClient from "@/components/account/wishlist-client";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  await requireUser("/wishlist");
  return <WishlistClient />;
}
