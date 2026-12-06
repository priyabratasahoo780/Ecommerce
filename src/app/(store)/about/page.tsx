import Link from "next/link";

const PILLARS = [
  {
    icon: "💵",
    accent: "bg-coffee-100 text-coffee-700 border-coffee-200",
    title: "Cash on Delivery",
    desc: "Shop confidently without prepayment. Pay securely at your doorstep when your order arrives.",
  },
  {
    icon: "🛒",
    accent: "bg-coffee-100 text-coffee-700 border-coffee-200",
    title: "Guest & Synced Cart",
    desc: "Save items locally as a guest, then sign in anytime to merge and sync your cart across devices.",
  },
  {
    icon: "↺",
    accent: "bg-emerald-50 text-emerald-600 border-emerald-100",
    title: "7-Day Easy Returns",
    desc: "Need to send something back? Request returns directly from your order details page within 7 days.",
  },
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
            className="rounded-2xl border border-coffee-200/80 bg-white p-6 shadow-xs space-y-3 hover:shadow-md hover:border-coffee-200 transition-all"
          >
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center text-lg ${item.accent}`}
            >
              {item.icon}
            </div>
            <h2 className="text-base font-bold text-coffee-950">{item.title}</h2>
            <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-2xl border border-coffee-200/80 bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-coffee-700">
              Our Platform
            </p>
            <h2 className="text-2xl font-bold text-coffee-950">
              Designed for speed, clarity, and trust.
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Whether you are browsing anonymously as a guest or signing in to manage past deliveries, NovaMart keeps your cart and wishlist seamlessly preserved. Every review comes exclusively from verified buyers who received the product.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-coffee-100">
            <div className="rounded-xl bg-coffee-50 p-3 text-center">
              <p className="text-lg font-extrabold text-coffee-950">290+</p>
              <p className="text-[11px] font-medium text-stone-500">Products</p>
            </div>
            <div className="rounded-xl bg-coffee-50 p-3 text-center">
              <p className="text-lg font-extrabold text-coffee-950">35</p>
              <p className="text-[11px] font-medium text-stone-500">Departments</p>
            </div>
            <div className="rounded-xl bg-coffee-50 p-3 text-center">
              <p className="text-lg font-extrabold text-emerald-600">$50+</p>
              <p className="text-[11px] font-medium text-stone-500">Free Shipping</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-coffee-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-coffee-700">
              How It Works
            </p>
            <h2 className="text-2xl font-bold text-coffee-950 mt-1">
              From discovery to doorstep in three steps
            </h2>
          </div>

          <div className="space-y-4">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 rounded-xl border border-coffee-100 bg-coffee-50/70 p-4"
              >
                <span className="px-2.5 py-1 rounded-lg bg-coffee-700 text-white text-xs font-extrabold tabular-nums shrink-0">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-coffee-950">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-coffee-200 bg-coffee-100/70 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-coffee-950">
            Have a question about an order or product?
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Reach out to our customer support team or review our store policies anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/contact"
            className="px-4 py-2 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-xs font-semibold transition"
          >
            Contact Support
          </Link>
          <Link
            href="/terms"
            className="px-4 py-2 rounded-xl border border-coffee-300 bg-white hover:bg-coffee-50 text-coffee-800 text-xs font-semibold transition"
          >
            Terms &amp; Policies
          </Link>
        </div>
      </section>
    </div>
  );
}
