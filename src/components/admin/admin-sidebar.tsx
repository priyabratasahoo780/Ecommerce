"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/admin/admin-logout-button";

interface AdminSidebarProps {
  userName: string;
  userEmail: string;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/reviews", label: "Reviews" },
];

export function AdminSidebar({ userName, userEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="w-full md:w-64 md:min-h-screen md:sticky md:top-0 bg-gradient-to-b from-orange-50 via-orange-50/90 to-amber-50/70 text-stone-800 shrink-0 flex flex-col justify-between p-4 sm:p-5 border-b md:border-b-0 md:border-r border-orange-200/80">
      <div className="space-y-4 md:space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow-xs">
              A
            </span>
            <div>
              <p className="text-sm font-bold text-stone-900 leading-tight">
                NovaMart Admin
              </p>
              <p className="text-[11px] font-medium text-orange-700/80">
                Control Center
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle admin navigation"
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-xl border border-orange-200 bg-white text-stone-700 hover:bg-orange-100 transition cursor-pointer"
          >
            {mobileOpen ? (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className={`${mobileOpen ? "flex" : "hidden"} md:flex flex-col gap-1`}
        >
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-orange-500 text-white font-semibold shadow-xs"
                    : "text-stone-700 hover:bg-orange-100/80 hover:text-orange-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:block pt-5 mt-5 md:mt-6 border-t border-orange-200/80 space-y-3`}
      >
        <div className="rounded-xl bg-white/80 border border-orange-200/70 p-3 text-xs">
          <p className="font-bold text-stone-900 truncate">{userName}</p>
          <p className="text-stone-500 truncate">{userEmail}</p>
        </div>
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="block w-full text-center py-2 rounded-xl border border-orange-200 bg-white text-xs font-semibold text-orange-800 hover:bg-orange-100/80 transition"
        >
          View Storefront →
        </Link>
        <AdminLogoutButton />
      </div>
    </aside>
  );
}
