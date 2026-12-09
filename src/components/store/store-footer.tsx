"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StoreFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-[#232F3E] bg-[#131921] text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-2.5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              
              <img
                src="/images/logo.svg"
                alt="Velora Logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg"
              />
              <span className="text-base font-extrabold tracking-tight text-white">
                {process.env.NEXT_PUBLIC_STORE_NAME || "Velora"}
              </span>
            </Link>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Curated electronics, fashion, fitness, and home essentials with verified buyer reviews and Cash on Delivery checkout.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-[#E69F00] text-[10px]">
                Shop
              </p>
              <ul className="space-y-2 text-slate-300 font-medium">
                <li>
                  <Link href="/products" className="hover:text-[#E69F00] transition">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="hover:text-[#E69F00] transition">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-[#E69F00] transition">
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-[#E69F00] text-[10px]">
                Account
              </p>
              <ul className="space-y-2 text-slate-300 font-medium">
                <li>
                  <Link href="/orders" className="hover:text-[#E69F00] transition">
                    My Orders
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-[#E69F00] transition">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-[#E69F00] transition">
                    Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-wider text-[#E69F00] text-[10px]">
                Company
              </p>
              <ul className="space-y-2 text-slate-300 font-medium">
                <li>
                  <Link href="/about" className="hover:text-[#E69F00] transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#E69F00] transition">
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#E69F00] transition">
                    Terms &amp; Returns
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#232F3E] flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>Velora Storefront • Cash on Delivery &amp; 7-Day Returns</p>
          <p className="text-[#E69F00] font-semibold">Free shipping on orders over $50</p>
        </div>
      </div>
    </footer>
  );
}
