import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAdminOrders } from "@/lib/services/order.service";
import { getStatusBadgeClasses } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await requireAdmin("/admin/orders");
  const resolved = await searchParams;
  
  const status = resolved?.status?.toUpperCase() || "PENDING";
  const search = resolved?.search?.trim() || "";
  const page = Math.max(1, Number.parseInt(resolved?.page || "1", 10) || 1);

  const { orders, total, totalPages } = await listAdminOrders({
    status,
    search,
    page,
    limit: 15,
  });

  const buildHref = (nextStatus: string, nextPage = 1) => {
    const params = new URLSearchParams();
    params.set("status", nextStatus);
    if (search) params.set("search", search);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
          <p className="text-sm text-slate-500">
            {total} order{total === 1 ? "" : "s"} matching filter ({status})
          </p>
        </div>

        <form action="/admin/orders" method="GET" className="flex w-full sm:w-auto gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 flex-1 sm:flex-none sm:w-60 min-w-0"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer transition"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildHref(tab.key, 1)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                active
                  ? "bg-orange-500 text-white border-orange-500 shadow-2xs"
                  : "bg-white text-stone-600 border-orange-200/80 hover:bg-orange-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-orange-200/80 bg-white overflow-hidden shadow-2xs">
        {orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders found for status <span className="font-semibold">{status}</span>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-orange-50/70 border-b border-orange-200/80 text-stone-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const cust =
                    typeof order.user === "object"
                      ? order.user
                      : { name: "User", email: "" };
                  const itemCount = order.items.reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  );

                  return (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{cust.name}</p>
                        <p className="text-[11px] text-slate-500">{cust.email}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{itemCount}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClasses(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200/70 hover:bg-orange-500 hover:text-white font-semibold transition"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <p className="text-slate-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={buildHref(status, page - 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                ← Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={buildHref(status, page + 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
