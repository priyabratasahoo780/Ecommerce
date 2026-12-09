import Link from "next/link";

const POLICIES = [
  {
    num: "01",
    title: "Orders & Cash on Delivery",
    body: "All orders placed on Velora are confirmed subject to live stock availability and fulfilled via Cash on Delivery, UPI, or Card reference. Customers can cancel any order directly from their order details page while it remains in Pending or Confirmed status, which automatically restores product stock.",
  },
  {
    num: "02",
    title: "7-Day Return Window",
    body: "Customers may request a return within 7 days of delivery from their order details page. Once reviewed and approved by an administrator, product inventory is restored and the corresponding refund entry is recorded cleanly.",
  },
  {
    num: "03",
    title: "Verified Buyer Reviews",
    body: "To keep product ratings trustworthy, reviews can only be submitted by customers who have purchased and received the product in a delivered order. Each customer may maintain one verified review per product.",
  },
];

export default function TermsPage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-coffee-200/80 pb-5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-coffee-100 text-coffee-800 border border-coffee-200 text-[11px] font-bold uppercase tracking-wider mb-2">
          Store Policies
        </span>
        <h1 className="text-3xl font-bold text-coffee-950">
          Terms &amp; Conditions
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          Clear policies covering Cash on Delivery fulfillment, cancellations, 7-day returns, and verified buyer reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {POLICIES.map((policy) => (
            <section
              key={policy.num}
              className="p-6 border border-coffee-200/80 rounded-2xl bg-white shadow-xs flex items-start gap-4"
            >
              <span className="px-2.5 py-1 rounded-lg bg-coffee-100 text-coffee-800 border border-coffee-200 text-xs font-extrabold tabular-nums shrink-0">
                {policy.num}
              </span>
              <div className="space-y-1.5">
                <h2 className="font-bold text-coffee-950 text-base">
                  {policy.title}
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {policy.body}
                </p>
              </div>
            </section>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-coffee-200/80 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-coffee-950">Need Help?</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            You can track orders, cancel unshipped purchases, or request returns right from your account dashboard.
          </p>
          <div className="flex flex-col gap-2">
            <Link
              href="/orders"
              className="w-full py-2.5 px-4 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold text-center transition"
            >
              Manage My Orders
            </Link>
            <Link
              href="/contact"
              className="w-full py-2.5 px-4 rounded-xl border border-coffee-200 hover:bg-coffee-50 text-coffee-800 text-xs font-semibold text-center transition"
            >
              Contact Support
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
