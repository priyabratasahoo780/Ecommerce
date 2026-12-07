import Link from "next/link";

const PILLARS = [
  {
    badge: "Zero Prepayment",
    badgeClass: "bg-coffee-100 text-coffee-800 border-coffee-200",
    title: "Cash on Delivery",
    desc: "Shop confidently without upfront online payment. Inspect your package and pay securely at your doorstep when it arrives.",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.9}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z"
        />
      </svg>
    ),
  },
  {
    badge: "Auto-Synced",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
    title: "Guest & Synced Cart",
    desc: "Save items locally as a guest, then sign in anytime to merge and synchronize your cart seamlessly across sessions.",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.9}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
        />
      </svg>
    ),
  },
  {
    badge: "Hassle-Free",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    title: "7-Day Easy Returns",
    desc: "Need to send something back? Request a return directly from your order details page within 7 days of delivery.",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.9}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
        />
      </svg>
    ),
  },
];

const PLATFORM_PROMISES = [
  "Verified reviews exclusively from delivered customer orders",
  "Live server-side inventory checks & stock reservation at checkout",
  "Full order timeline visibility from Pending through Delivery",
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Browse Curated Departments",
    text: "Filter across electronics, apparel, home goods, fitness, and daily essentials by brand, price, and category.",
  },
  {
    step: "02",
    title: "Save Favorites & Build Your Cart",
    text: "Bookmark items to your Wishlist or add variants to your cart — your progress stays saved automatically.",
  },
  {
    step: "03",
    title: "Track, Cancel & Review Orders",
    text: "Follow live status updates from Pending to Delivered, and share verified buyer reviews after delivery.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-10">
      
      <section className="relative overflow-hidden rounded-3xl bg-coffee-950 text-white p-8 sm:p-12 shadow-lg">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02]"
          style={{ backgroundImage: "url('/images/about-hero-bg.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-coffee-950/92 via-coffee-900/75 to-coffee-950/40"
        />
        <div className="relative z-10 max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/10 border border-white/15 px-3 py-1 rounded-full text-coffee-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            About NovaMart
          </span>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Curated everyday essentials, built around effortless shopping.
          </h1>

          <p className="text-coffee-100/90 text-sm sm:text-base leading-relaxed">
            NovaMart brings together quality electronics, fashion, home essentials, and lifestyle gear with transparent pricing, verified buyer reviews, and hassle-free Cash on Delivery checkout.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl bg-white text-coffee-950 hover:bg-coffee-100 text-sm font-semibold shadow-xs transition"
            >
              Explore Products →
            </Link>
            <Link
              href="/categories"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PILLARS.map((item) => (
          <div
            key={item.title}
            className="group rounded-2xl border border-coffee-200/90 bg-gradient-to-br from-white via-white to-coffee-50/90 p-6 shadow-xs space-y-3.5 hover:shadow-md hover:border-coffee-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-coffee-800 to-coffee-950 text-coffee-50 flex items-center justify-center shadow-sm ring-4 ring-coffee-100 group-hover:scale-105 transition-transform duration-200">
                {item.icon}
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${item.badgeClass}`}
              >
                {item.badge}
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-coffee-950">{item.title}</h2>
              <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-2xl border border-coffee-200/90 bg-gradient-to-br from-white via-white to-coffee-50/60 p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-coffee-700 bg-coffee-100/80 border border-coffee-200 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-coffee-700" />
              Our Platform
            </span>
            <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-coffee-950 leading-snug">
              Designed for speed, clarity, and trust.
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Whether you are browsing anonymously as a guest or signing in to manage past deliveries, NovaMart keeps your cart and wishlist seamlessly preserved.
            </p>

            <ul className="space-y-2.5 pt-2">
              {PLATFORM_PROMISES.map((promise) => (
                <li
                  key={promise}
                  className="flex items-start gap-2.5 rounded-xl border border-coffee-100 bg-coffee-50/80 px-3.5 py-2.5 text-xs font-medium text-coffee-900"
                >
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>{promise}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-coffee-100">
            <div className="rounded-xl border border-coffee-200/80 bg-white p-3.5 text-center shadow-2xs">
              <p className="text-xl font-extrabold text-coffee-950 tabular-nums">
                250+
              </p>
              <p className="text-[11px] font-semibold text-stone-500 mt-0.5">
                Curated Products
              </p>
            </div>
            <div className="rounded-xl border border-coffee-200/80 bg-white p-3.5 text-center shadow-2xs">
              <p className="text-xl font-extrabold text-coffee-950 tabular-nums">
                35
              </p>
              <p className="text-[11px] font-semibold text-stone-500 mt-0.5">
                Departments
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-center shadow-2xs">
              <p className="text-xl font-extrabold text-emerald-700 tabular-nums">
                $50+
              </p>
              <p className="text-[11px] font-semibold text-emerald-800/80 mt-0.5">
                Free Shipping
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-coffee-200/90 bg-gradient-to-br from-white via-white to-coffee-50/60 p-6 sm:p-8 shadow-xs space-y-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-coffee-700 bg-coffee-100/80 border border-coffee-200 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-coffee-700" />
              How It Works
            </span>
            <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-coffee-950 mt-3 leading-snug">
              From discovery to doorstep in three steps
            </h2>
          </div>

          <div className="space-y-3.5">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="group flex items-start gap-4 rounded-2xl border border-coffee-200/80 bg-white p-4 shadow-2xs hover:border-coffee-300 hover:bg-coffee-50/50 transition-all duration-200"
              >
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-coffee-800 to-coffee-950 text-coffee-50 text-xs font-extrabold tabular-nums flex items-center justify-center shrink-0 shadow-xs">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-coffee-950">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-coffee-200 bg-gradient-to-r from-coffee-950 via-coffee-900 to-coffee-800 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white">
            Have a question about an order or product?
          </h2>
          <p className="text-xs sm:text-sm text-coffee-100/85 mt-1">
            Reach out to our customer support team or review our store policies anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/contact"
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-coffee-100 text-coffee-950 text-xs font-bold shadow-xs transition"
          >
            Contact Support
          </Link>
          <Link
            href="/terms"
            className="px-4 py-2.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
          >
            Terms &amp; Policies
          </Link>
        </div>
      </section>
    </div>
  );
}
