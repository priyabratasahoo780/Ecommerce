import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderForActor } from "@/lib/services/order.service";
import { getStatusBadgeClasses } from "@/lib/order-status";
import UserOrderActions from "@/components/orders/user-order-actions";
import { SafeProductImage } from "@/components/ui/safe-product-image";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrderForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-coffee-700 hover:underline"
          >
            ← Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold text-coffee-950 mt-1 font-mono">
            {order.orderNumber}
          </h1>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClasses(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </div>

      <UserOrderActions
        orderId={order.id}
        currentStatus={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-coffee-200 bg-white p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
            Order Items
          </h2>
          <div className="divide-y divide-coffee-100">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SafeProductImage
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover border border-coffee-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-bold text-coffee-950 hover:text-coffee-700 truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-stone-500">
                      Variant: {item.variant} • Qty: {item.quantity} × $
                      {item.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-coffee-950 shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-coffee-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Free"
                  : `$${order.shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-coffee-950 text-base pt-1">
              <span>Total ({order.paymentMethod})</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-coffee-200 bg-white p-5 space-y-1.5 text-xs shadow-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-400 text-[10px]">
              Shipping Address
            </h2>
            <p className="text-sm font-bold text-coffee-950">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-stone-600">{order.shippingAddress.addressLine}</p>
            <p className="text-stone-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-stone-500">Phone: {order.shippingAddress.phone}</p>
            <p className="text-coffee-800 font-semibold pt-1">
              Payment:{" "}
              {order.paymentMethod === "UPI"
                ? "UPI"
                : order.paymentMethod === "CARD"
                ? "Credit / Debit Card"
                : "Cash on Delivery"}
              {order.paymentReference ? ` (${order.paymentReference})` : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-coffee-200 bg-white p-5 space-y-3 shadow-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-400 text-[10px]">
              Status Timeline
            </h2>
            <ol className="space-y-3 border-l-2 border-coffee-200 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="relative text-xs space-y-0.5">
                  <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-coffee-700 ring-2 ring-white" />
                  <p className="font-bold text-coffee-950">
                    {entry.status}{" "}
                    <span className="font-normal text-stone-400">
                      ({entry.role})
                    </span>
                  </p>
                  {entry.note && (
                    <p className="text-stone-600">{entry.note}</p>
                  )}
                  <p className="text-[10px] text-stone-400">
                    {new Date(entry.changedAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
