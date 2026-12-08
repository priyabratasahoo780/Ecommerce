"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/admin/admin-logout-button";

interface AdminSidebarProps {
  userName: string;
  userEmail: string;
}

const ADMIN_NAV: Array<{
  href: string;
  label: string;
  exact?: boolean;
  icon: React.ReactNode;
}> = [
  {
    href: "/admin",
    label: "Dashboard",
    exact: true,
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
      </svg>
    ),
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
  },
];

export function AdminSidebar({ userName, userEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="w-full md:w-64 md:fixed md:inset-y-0 md:left-0 md:z-30 md:overflow-y-auto bg-gradient-to-b from-[#FFF7ED] via-[#FFEDD5]/70 to-[#FEF3C7]/45 text-stone-800 shrink-0 flex flex-col justify-between p-4 sm:p-5 border-b md:border-b-0 md:border-r border-orange-200/90">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/90 border border-orange-200/80 p-2.5 shadow-2xs">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white font-extrabold flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/25">
              N
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-stone-900 leading-tight truncate">
                NovaMart Admin
              </p>
              <p className="text-[11px] font-semibold text-orange-600 truncate">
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
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className={`${mobileOpen ? "flex" : "hidden"} md:flex flex-col gap-1.5`}
        >
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-orange-700/70">
            Menu
          </p>
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-sm shadow-orange-500/20"
                    : "font-medium text-stone-700 hover:bg-orange-100/90 hover:text-orange-950"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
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
        <div className="flex items-center gap-2.5 rounded-2xl bg-white/90 border border-orange-200/75 p-3 shadow-2xs">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {userName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-stone-900 truncate">{userName}</p>
            <p className="text-[11px] text-stone-500 truncate">{userEmail}</p>
          </div>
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
