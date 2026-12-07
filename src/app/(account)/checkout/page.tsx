import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import CheckoutForm from "@/components/orders/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const serverItems = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-coffee-950">Checkout</h1>
        <p className="text-sm text-stone-500">
          Complete your shipping address and payment method to place your order.
        </p>
      </div>

      <CheckoutForm defaultName={user.name} serverItems={serverItems} />
    </div>
  );
}
