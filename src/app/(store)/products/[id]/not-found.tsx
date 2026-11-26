import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="p-12 text-center border border-slate-200 bg-white rounded-2xl space-y-4 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
      <p className="text-sm text-slate-500">
        The product you are looking for does not exist or is no longer active.
      </p>
      <Link
        href="/products"
        className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
      >
        Browse All Products
      </Link>
    </div>
  );
}
