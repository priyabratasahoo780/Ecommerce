"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface AccountNavProps {
  isAdmin: boolean;
}

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/account", label: "Profile" },
  { href: "/checkout", label: "Checkout" },
];

export function AccountNav({ isAdmin }: AccountNavProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="Account navigation"
      className="flex flex-wrap lg:flex-col gap-1.5 lg:gap-1"
    >
      {ACCOUNT_LINKS.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`px-3 py-2 rounded-xl text-sm transition ${
              active
                ? "bg-blue-50 text-blue-700 font-semibold border border-blue-100"
                : "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
            }`}
          >
            {item.label}
          </Link>
        );
      })}

      {isAdmin && (
        <Link
          href="/admin"
          className="lg:mt-2 px-3 py-2 rounded-xl text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
        >
          Admin Panel →
        </Link>
      )}
    </nav>
  );
}
