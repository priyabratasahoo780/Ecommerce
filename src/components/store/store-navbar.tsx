"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function StoreNavbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const user =
    status === "authenticated" && session?.user
      ? {
          id: session.user.id,
          name: session.user.name || "User",
          email: session.user.email || "",
          role: session.user.role || "USER",
        }
      : null;
  const authLoading = status === "loading";
  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userDropdownOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setUserDropdownOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setUserDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [userDropdownOpen]);

  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);
  const lastAddedItem = useCartStore((s) => s.lastAddedItem);
  const clearLastAdded = useCartStore((s) => s.clearLastAdded);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  useEffect(() => {
    if (!lastAddedItem) return;
    const timer = window.setTimeout(() => {
      clearLastAdded();
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [lastAddedItem, clearLastAdded]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const cartCount = cartHydrated
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = wishlistHydrated ? wishlistIds.length : 0;

  async function handleLogout() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("novamart-synced-user");
    }
    clearCart();
    await signOut({ callbackUrl: "/login" });
  }

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-[#232F3E] bg-[#131921] text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          
          <img
            src="/images/logo.svg"
            alt="Velora Logo"
            width={36}
            height={36}
            className="w-9 h-9 rounded-xl shadow-xs"
          />
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              {process.env.NEXT_PUBLIC_STORE_NAME || "Velora"}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-1"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition ${
                isActive(link.href)
                  ? "bg-[#232F3E] text-[#E69F00] font-semibold"
                  : "text-slate-200 hover:text-white hover:bg-[#232F3E]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form
          action="/products"
          method="GET"
          className="hidden lg:flex items-center flex-1 max-w-xs"
        >
          <input
            type="search"
            name="search"
            placeholder="Search Velora..."
            aria-label="Search products"
            className="w-full rounded-xl border-2 border-transparent bg-white px-3.5 py-1.5 text-sm text-[#0F1111] placeholder:text-slate-500 focus:outline-none focus:border-[#E69F00]"
          />
        </form>

        <div className="flex items-center gap-2">
          
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 rounded-xl text-slate-200 hover:bg-[#232F3E] hover:text-[#E69F00] transition"
          >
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold transition-all duration-300 ${
                lastAddedItem
                  ? "border-[#E69F00] bg-[#232F3E] text-white ring-2 ring-[#E69F00]/45 scale-105 shadow-sm"
                  : "border-[#232F3E] bg-[#232F3E] hover:bg-[#37475A] text-white"
              }`}
            >
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${
                  lastAddedItem ? "-rotate-6 scale-110 text-[#E69F00]" : "text-[#E69F00]"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
              <span className="hidden sm:inline">Bag</span>
              <span className="relative px-1.5 py-0.5 rounded-full bg-[#E69F00] text-[#131921] text-[11px] font-extrabold min-w-[20px] text-center tabular-nums">
                {cartCount}
                {lastAddedItem && (
                  <span className="absolute -inset-0.5 rounded-full bg-emerald-400/50 animate-ping pointer-events-none" />
                )}
              </span>
            </Link>

            {lastAddedItem && (
              <div
                role="status"
                aria-live="polite"
                className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-full sm:mt-2.5 w-[calc(100vw-1.5rem)] sm:w-80 rounded-2xl border border-coffee-200 bg-white p-3.5 shadow-xl z-50 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white inline-flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <span>Added to your bag</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearLastAdded}
                    aria-label="Dismiss notification"
                    className="text-stone-400 hover:text-coffee-900 text-xs font-bold px-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-coffee-50/80 border border-coffee-100 p-2.5">
                  <img
                    src={lastAddedItem.image || "/images/logo.svg"}
                    alt={lastAddedItem.name}
                    className="w-12 h-12 rounded-lg object-cover border border-coffee-200 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-coffee-950 truncate">
                      {lastAddedItem.name}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      {lastAddedItem.variant} · Qty +{lastAddedItem.quantity}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/cart"
                    onClick={clearLastAdded}
                    className="py-2 rounded-xl border border-coffee-300 bg-white hover:bg-coffee-50 text-center text-xs font-bold text-coffee-900 transition"
                  >
                    View Bag ({cartCount})
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={clearLastAdded}
                    className="py-2 rounded-xl bg-coffee-950 hover:bg-coffee-800 text-center text-xs font-bold text-white transition"
                  >
                    Checkout →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {authLoading ? (
            <div className="hidden md:block w-28 h-9 rounded-xl bg-coffee-100 animate-pulse" />
          ) : user ? (
            <div ref={dropdownRef} className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                onClick={() => setUserDropdownOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#232F3E] bg-[#232F3E] hover:bg-[#37475A] text-sm font-semibold text-white transition cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#E69F00] text-[#131921] text-xs font-extrabold flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                {user.role === "ADMIN" && (
                  <span className="px-1.5 py-0.5 rounded bg-[#E69F00]/20 text-[#E69F00] text-[10px] font-bold">
                    ADMIN
                  </span>
                )}
                <svg
                  className={`w-3.5 h-3.5 text-stone-400 transition-transform ${
                    userDropdownOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {userDropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-coffee-200 bg-white p-2 shadow-xl z-50 space-y-1"
                >
                  <div className="px-3 py-2 border-b border-coffee-100">
                    <p className="text-xs font-bold text-coffee-950 truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-stone-500 truncate">
                      {user.email}
                    </p>
                  </div>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-3 py-2 rounded-xl text-xs font-bold text-coffee-800 bg-coffee-100 hover:bg-coffee-200"
                    >
                      Admin Panel →
                    </Link>
                  )}
                  <Link
                    href="/orders"
                    onClick={() => setUserDropdownOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-coffee-800 hover:bg-coffee-100"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setUserDropdownOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-coffee-800 hover:bg-coffee-100"
                  >
                    Wishlist
                  </Link>
                  <Link
                    href="/account"
                    onClick={() => setUserDropdownOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-coffee-800 hover:bg-coffee-100"
                  >
                    Account Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-[#232F3E] hover:text-white transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-2 rounded-xl text-sm font-bold bg-[#E69F00] hover:bg-[#F59E0B] text-[#131921] shadow-xs transition"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="md:hidden p-2 rounded-xl border border-[#232F3E] bg-[#232F3E] text-white hover:bg-[#37475A] cursor-pointer"
          >
            {menuOpen ? (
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
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-coffee-200 bg-white px-4 py-4 space-y-3">
          <form action="/products" method="GET" className="flex gap-2">
            <input
              type="search"
              name="search"
              placeholder="Search products..."
              className="flex-1 rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-coffee-700 text-white text-xs font-semibold"
            >
              Go
            </button>
          </form>

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-coffee-100 text-coffee-800 font-semibold"
                    : "text-coffee-800"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-coffee-100 flex flex-col gap-1.5">
            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-bold text-coffee-800 bg-coffee-100"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-coffee-800"
                >
                  My Orders
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-coffee-800"
                >
                  Wishlist
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-coffee-800"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 text-center rounded-xl border border-coffee-300 text-sm font-semibold text-coffee-800"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 text-center rounded-xl bg-coffee-700 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
