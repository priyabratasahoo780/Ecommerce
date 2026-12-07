import React from "react";

interface HighlightItem {
  title: string;
  subtitle: string;
  badge: string;
  accentClass: string;
  icon: React.ReactNode;
}

const HOME_HIGHLIGHTS: HighlightItem[] = [
  {
    title: "Free Express Shipping",
    subtitle: "Complimentary delivery on all orders over $50",
    badge: "$50+ Orders",
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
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
          d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
        />
      </svg>
    ),
  },
  {
    title: "Cash on Delivery",
    subtitle: "Inspect your order and pay safely at your doorstep",
    badge: "Pay at Door",
    accentClass: "bg-coffee-100 text-coffee-800 border-coffee-200",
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
    title: "Verified Buyer Reviews",
    subtitle: "Authentic ratings exclusively from delivered orders",
    badge: "Trusted",
    accentClass: "bg-amber-50 text-amber-800 border-amber-200/80",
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
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
];

const COMPACT_HIGHLIGHTS: Array<{
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {
    title: "Free Shipping",
    subtitle: "Orders over $50",
    icon: HOME_HIGHLIGHTS[0].icon,
  },
  {
    title: "Cash on Delivery",
    subtitle: "Pay at your door",
    icon: HOME_HIGHLIGHTS[1].icon,
  },
  {
    title: "Easy Returns",
    subtitle: "7-day return window",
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

export function StoreHighlights({
  variant = "home",
}: {
  variant?: "home" | "compact";
}) {
  if (variant === "compact") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
        {COMPACT_HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-2.5 rounded-xl border border-coffee-200/90 bg-gradient-to-br from-coffee-50 to-white px-3 py-2.5 shadow-2xs"
          >
            <span className="w-8 h-8 rounded-lg bg-coffee-900 text-coffee-100 flex items-center justify-center shrink-0">
              {item.icon}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-coffee-950 truncate">
                {item.title}
              </p>
              <p className="text-[11px] text-stone-500 truncate">
                {item.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Store benefits" className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {HOME_HIGHLIGHTS.map((item) => (
        <div
          key={item.title}
          className="group relative overflow-hidden rounded-2xl border border-coffee-200/90 bg-gradient-to-br from-white via-white to-coffee-50/90 p-5 shadow-xs hover:shadow-md hover:border-coffee-300 hover:-translate-y-0.5 transition-all duration-200"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-coffee-800 to-coffee-950 text-coffee-50 flex items-center justify-center shrink-0 shadow-sm ring-4 ring-coffee-100 group-hover:scale-105 transition-transform duration-200">
              {item.icon}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-coffee-950 leading-snug">
                  {item.title}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${item.accentClass}`}
                >
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">
                {item.subtitle}
              </p>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
