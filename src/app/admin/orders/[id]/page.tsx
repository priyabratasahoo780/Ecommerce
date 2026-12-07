import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderForActor } from "@/lib/services/order.service";
import { getStatusBadgeClasses } from "@/lib/order-status";
import AdminOrderActions from "@/components/admin/admin-order-actions";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin(`/admin/orders/${id}`);

  const order = await getOrderForActor(id, admin.id, admin.role);
  if (!order) {
    notFound();
  }

  const cust =
    typeof order.user === "object"
      ? order.user
      : { name: "Customer", email: "" };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 font-mono mt-1">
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

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Order Workflow Actions
        </h2>
        <AdminOrderActions orderId={order.id} currentStatus={order.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Items ({order.items.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.variant} • Qty {item.quantity} × ${item.price.toFixed(2)}
                  </p>
                </div>
                <span className="font-bold text-slate-900 shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-extrabold text-slate-900">
            <span>Total ({order.paymentMethod})</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5 text-xs shadow-2xs">
            <h2 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
              Customer &amp; Shipping
            </h2>
            <p className="font-bold text-slate-900 text-sm">{cust.name}</p>
            <p className="text-slate-500">{cust.email}</p>
            <hr className="my-2 border-slate-100" />
            <p className="font-semibold text-slate-800">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-slate-500">Phone: {order.shippingAddress.phone}</p>
            <p className="text-slate-700 font-semibold pt-1">
              Payment: {order.paymentMethod}
              {order.paymentReference ? ` (${order.paymentReference})` : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
            <h2 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
              Status History
            </h2>
            <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="relative text-xs space-y-0.5">
                  <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-2 ring-white" />
                  <p className="font-bold text-slate-900">
                    {entry.status} ({entry.role})
                  </p>
                  {entry.note && <p className="text-slate-600">{entry.note}</p>}
                  <p className="text-[10px] text-slate-400">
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
