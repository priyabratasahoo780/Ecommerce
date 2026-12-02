"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="p-8 rounded-2xl border border-rose-200 bg-rose-50 text-center space-y-3">
      <h2 className="text-lg font-bold text-rose-900">
        Something went wrong in your account view
      </h2>
      <p className="text-sm text-rose-700">{error.message}</p>
      <button
        type="button"
        onClick={() => reset()}
        className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
      >
        Retry
      </button>
    </div>
  );
}
