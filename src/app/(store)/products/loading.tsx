export default function ProductsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-coffee-200" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-72 rounded-2xl border border-coffee-200 bg-white p-4 space-y-3"
          >
            <div className="h-36 rounded-xl bg-coffee-200" />
            <div className="h-4 w-3/4 rounded bg-coffee-200" />
            <div className="h-3 w-1/2 rounded bg-coffee-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
