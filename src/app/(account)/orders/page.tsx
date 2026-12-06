import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { getStatusBadgeClasses } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const FILTER_TABS = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "RETURNS", label: "Returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [user, resolved] = await Promise.all([requireUser("/orders"), searchParams]);
  const activeFilter = resolved?.status?.toUpperCase() || "ALL";
  const orders = await listUserOrders(user.id, activeFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-coffee-950">My Orders</h1>
          <p className="text-sm text-stone-500">
            View your order history, status timeline, and manage cancellations or returns.
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs font-semibold text-coffee-700 hover:underline"
        >
          Continue Shopping →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.key === "ALL" ? "/orders" : `/orders?status=${tab.key}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                active
                  ? "bg-coffee-700 text-white border-coffee-700"
                  : "bg-white text-stone-600 border-coffee-200 hover:bg-coffee-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-coffee-300 bg-white text-center space-y-3">
          <p className="text-base font-bold text-coffee-950">No orders found</p>
          <p className="text-sm text-stone-500">
            Orders matching this filter will appear here.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl bg-coffee-700 text-white text-xs font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block p-5 rounded-2xl border border-coffee-200 bg-white hover:border-coffee-300 hover:shadow-sm transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-mono text-sm font-bold text-coffee-950">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-stone-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      • {itemCount} item{itemCount === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClasses(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    <span className="text-base font-extrabold text-coffee-950">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
