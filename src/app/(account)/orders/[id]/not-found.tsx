import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="p-10 rounded-2xl border border-slate-200 bg-white text-center space-y-3">
      <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
      <p className="text-sm text-slate-500">
        This order does not exist or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="inline-block px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
