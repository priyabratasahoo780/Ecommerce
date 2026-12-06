export default function ProductDetailLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-6 w-48 rounded bg-coffee-200" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 aspect-square rounded-2xl bg-coffee-200" />
        <div className="md:col-span-7 h-80 rounded-2xl bg-coffee-200" />
      </div>
    </div>
  );
}
