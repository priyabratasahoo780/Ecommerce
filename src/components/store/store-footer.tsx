"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StoreFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-2.5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              
              <img
                src="/images/logo.svg"
                alt="NovaMart Logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg"
              />
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                {process.env.NEXT_PUBLIC_STORE_NAME || "NovaMart"}
              </span>
            </Link>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Curated electronics, fashion, fitness, and home essentials with verified buyer reviews and Cash on Delivery checkout.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                Shop
              </p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li>
                  <Link href="/products" className="hover:text-blue-600 transition">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="hover:text-blue-600 transition">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-blue-600 transition">
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                Account
              </p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li>
                  <Link href="/orders" className="hover:text-blue-600 transition">
                    My Orders
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-blue-600 transition">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-blue-600 transition">
                    Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                Company
              </p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li>
                  <Link href="/about" className="hover:text-blue-600 transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-blue-600 transition">
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-blue-600 transition">
                    Terms &amp; Returns
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>NovaMart Storefront • Cash on Delivery &amp; 7-Day Returns</p>
          <p>Free shipping on orders over $50</p>
        </div>
      </div>
    </footer>
  );
}
