import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="p-12 text-center border border-coffee-200 bg-white rounded-2xl space-y-4 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-coffee-950">Product Not Found</h1>
      <p className="text-sm text-stone-500">
        The product you are looking for does not exist or is no longer active.
      </p>
      <Link
        href="/products"
        className="inline-block px-5 py-2.5 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-semibold transition"
      >
        Browse All Products
      </Link>
    </div>
  );
}
