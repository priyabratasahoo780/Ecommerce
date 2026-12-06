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
                ? "bg-coffee-100 text-coffee-800 font-semibold border border-coffee-200"
                : "font-medium text-coffee-800 hover:bg-coffee-100 hover:text-coffee-950 border border-transparent"
            }`}
          >
            {item.label}
          </Link>
        );
      })}

      {isAdmin && (
        <Link
          href="/admin"
          className="lg:mt-2 px-3 py-2 rounded-xl text-sm font-bold text-coffee-800 bg-coffee-100 hover:bg-coffee-200 transition"
        >
          Admin Panel →
        </Link>
      )}
    </nav>
  );
}
