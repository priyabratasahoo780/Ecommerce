import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/stats.service";
import { getStatusBadgeClasses } from "@/lib/order-status";

export const dynamic = "force-dynamic";

async function AdminDashboardContent() {
  const stats = await getAdminStats();

  const orderCards = [
    {
      label: "Total Orders",
      value: stats.orders.total,
      tone: "text-stone-900",
      badgeBg: "bg-orange-100 text-orange-700",
      tag: "All",
    },
    {
      label: "Pending Orders",
      value: stats.orders.pending,
      tone: "text-orange-600",
      badgeBg: "bg-orange-100 text-orange-700",
      tag: "Action",
    },
    {
      label: "In Progress",
      value: stats.orders.inProgress,
      tone: "text-amber-600",
      badgeBg: "bg-amber-100 text-amber-700",
      tag: "Active",
    },
    {
      label: "Delivered",
      value: stats.orders.delivered,
      tone: "text-emerald-600",
      badgeBg: "bg-emerald-100 text-emerald-700",
      tag: "Completed",
    },
    {
      label: "Cancelled / Rejected",
      value: stats.orders.cancelledOrRejected,
      tone: "text-rose-600",
      badgeBg: "bg-rose-100 text-rose-700",
      tag: "Closed",
    },
    {
      label: "Return Requests",
      value: stats.orders.returnRequested,
      tone: "text-purple-600",
      badgeBg: "bg-purple-100 text-purple-700",
      tag: "Review",
    },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today, period: "Today" },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday, period: "Yesterday" },
    { label: "This Week", value: stats.revenue.thisWeek, period: "Mon – Now" },
    { label: "Last Week", value: stats.revenue.lastWeek, period: "Prev Week" },
    { label: "This Month", value: stats.revenue.thisMonth, period: "Month" },
    { label: "Total Ledger Revenue", value: stats.revenue.total, period: "All-Time" },
  ];

  return (
    <div className="space-y-7">
      <div className="rounded-3xl bg-gradient-to-r from-orange-500 via-orange-500 to-amber-500 text-white p-6 sm:p-7 shadow-md shadow-orange-500/15 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold uppercase tracking-wider">
            Live Ledger &amp; Store Pulse
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            ${stats.revenue.total.toFixed(2)} Total Net Revenue
          </h2>
          <p className="text-xs sm:text-sm text-orange-50/90">
            {stats.orders.pending} pending order{stats.orders.pending === 1 ? "" : "s"} awaiting review ·{" "}
            {stats.lowStockProducts.length} low-stock alert{stats.lowStockProducts.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/admin/orders"
            className="px-4 py-2 rounded-xl bg-white text-orange-700 hover:bg-orange-50 text-xs font-bold shadow-xs transition"
          >
            Review Orders →
          </Link>
          <Link
            href="/admin/products/new"
            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-orange-700/80">
          Revenue Ledger (Delivered Sales − Refunds)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="group p-5 rounded-2xl border border-orange-200/80 bg-gradient-to-br from-white via-white to-orange-50/75 shadow-2xs hover:border-orange-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-stone-500">{card.label}</p>
                <span className="px-2 py-0.5 rounded-full bg-orange-100/80 text-orange-700 text-[10px] font-bold">
                  {card.period}
                </span>
              </div>
              <p className="text-2xl sm:text-[26px] font-extrabold text-stone-900 mt-2 tabular-nums">
                ${card.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-orange-700/80">
          Order &amp; Catalog Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="p-4 rounded-2xl border border-orange-200/75 bg-white shadow-2xs hover:border-orange-300 hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-stone-500">{card.label}</p>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${card.badgeBg}`}>
                  {card.tag}
                </span>
              </div>
              <p className={`text-2xl font-extrabold mt-2 tabular-nums ${card.tone}`}>
                {card.value}
              </p>
            </div>
          ))}
          <div className="p-4 rounded-2xl border border-orange-200/75 bg-white shadow-2xs hover:border-orange-300 transition">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-stone-500">Active Products</p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700">
                Catalog
              </span>
            </div>
            <p className="text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
              {stats.counts.totalProducts}
            </p>
          </div>
          <div className="p-4 rounded-2xl border border-orange-200/75 bg-white shadow-2xs hover:border-orange-300 transition">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-stone-500">Customers</p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                Users
              </span>
            </div>
            <p className="text-2xl font-extrabold text-stone-900 mt-2 tabular-nums">
              {stats.counts.totalCustomers}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-orange-200/80 bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              Manage Orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-orange-200/70 text-stone-400 uppercase">
                <tr>
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100/80">
                {stats.recentOrders.map((order) => {
                  const customerName =
                    typeof order.user === "object" ? order.user.name : "User";
                  return (
                    <tr key={order.id} className="hover:bg-orange-50/40">
                      <td className="py-2.5 pr-3 font-mono font-bold">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-orange-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-stone-700">{customerName}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClasses(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold text-stone-900">
                        ${order.total.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-orange-200/80 bg-white p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">
              Low Stock (≤ 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              Inventory →
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="text-xs text-stone-500">All products are well stocked.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.lowStockProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2 text-xs border-b border-orange-100/80 pb-2"
                >
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="font-semibold text-stone-800 hover:text-orange-600 truncate"
                  >
                    {p.name}
                  </Link>
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold shrink-0">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin("/admin");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">
          Real-time order pipeline, ledger revenue, and low-stock alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-8 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
            Calculating order &amp; revenue statistics...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
