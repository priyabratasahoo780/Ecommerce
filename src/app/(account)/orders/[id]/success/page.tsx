import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderForActor } from "@/lib/services/order.service";
import ClearCartOnSuccess from "@/components/orders/clear-cart-on-success";
import { SafeProductImage } from "@/components/ui/safe-product-image";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  const placedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="max-w-3xl rounded-2xl border border-emerald-200 bg-white overflow-hidden shadow-xs">
      <ClearCartOnSuccess />

      <div className="bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white border-b border-emerald-100 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  Status: Pending
                </span>
                <span className="text-xs text-stone-500">Placed {placedDate}</span>
              </div>
              <h1 className="text-2xl font-bold text-coffee-950">
                Order Placed Successfully!
              </h1>
              <p className="text-sm text-stone-600 mt-0.5">
                Order Number:{" "}
                <span className="font-mono font-bold text-coffee-950">
                  {order.orderNumber}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-xl border border-emerald-200 bg-white px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Step 1 · Done
            </p>
            <p className="text-xs font-bold text-coffee-950 mt-0.5">
              Order Placed
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Step 2 · Next
            </p>
            <p className="text-xs font-bold text-coffee-950 mt-0.5">
              Store Confirmation
            </p>
          </div>
          <div className="rounded-xl border border-coffee-200 bg-white/70 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Step 3
            </p>
            <p className="text-xs font-bold text-coffee-800 mt-0.5">
              Pay on Delivery
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        <div className="rounded-xl bg-coffee-50 border border-coffee-200 divide-y divide-coffee-200">
          <div className="p-4 space-y-3">
            {order.items.map((item, i) => (
              <div
                key={`${item.productId}-${item.variant}-${i}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-lg border border-coffee-200 bg-white overflow-hidden shrink-0">
                    <SafeProductImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-coffee-950 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {item.variant} · Qty {item.quantity} × ${item.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-coffee-950 tabular-nums shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 space-y-1.5 text-sm bg-white/60">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-coffee-950 tabular-nums">
                ${order.subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span className="font-semibold text-coffee-950 tabular-nums">
                {order.shippingFee === 0 ? (
                  <span className="text-emerald-600">Free</span>
                ) : (
                  `$${order.shippingFee.toFixed(2)}`
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-coffee-200 flex justify-between text-base font-extrabold text-coffee-950 tabular-nums">
              <span>
                Total (
                {order.paymentMethod === "UPI"
                  ? "UPI"
                  : order.paymentMethod === "CARD"
                  ? "Card"
                  : "Cash on Delivery"}
                )
              </span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-coffee-200 p-4 text-xs text-stone-600 space-y-1">
            <p className="font-bold uppercase tracking-wider text-stone-400 text-[10px]">
              Shipping Address
            </p>
            <p className="font-semibold text-coffee-950 text-sm">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.phone}</p>
            <p>
              {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} {order.shippingAddress.pincode}
            </p>
          </div>

          <div className="rounded-xl border border-coffee-200 p-4 text-xs text-stone-600 space-y-1">
            <p className="font-bold uppercase tracking-wider text-stone-400 text-[10px]">
              Payment & Delivery
            </p>
            <p className="font-semibold text-coffee-950 text-sm">
              {order.paymentMethod === "UPI"
                ? "UPI Payment"
                : order.paymentMethod === "CARD"
                ? "Credit / Debit Card"
                : "Cash on Delivery"}
              {order.paymentReference ? ` (${order.paymentReference})` : ""}
            </p>
            <p>
              Order total:{" "}
              <span className="font-bold text-coffee-950">${order.total.toFixed(2)}</span>
            </p>
            <p className="text-stone-500">
              You can cancel this order anytime before it is confirmed or shipped.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/orders/${order.id}`}
            className="px-5 py-2.5 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-semibold shadow-xs transition"
          >
            View Order →
          </Link>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-xl border border-coffee-300 bg-white hover:bg-coffee-50 text-coffee-800 text-sm font-semibold transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
