"use client";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="p-10 rounded-2xl border border-rose-200 bg-rose-50 text-center space-y-3">
      <h2 className="text-lg font-bold text-rose-900">
        Unable to load products
      </h2>
      <p className="text-sm text-rose-700">
        {error.message || "Something went wrong while loading the catalog."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
      >
        Try Again
      </button>
    </div>
  );
}
