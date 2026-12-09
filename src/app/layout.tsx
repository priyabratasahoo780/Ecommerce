import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthSessionProvider } from "@/components/providers/auth-session-provider";
import CartSync from "@/components/cart/cart-sync";
import StoreNavbar from "@/components/store/store-navbar";
import StoreFooter from "@/components/store/store-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Velora — Curated Full-Stack Storefront",
  description: "Shop electronics, fashion, home essentials, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-coffee-50 text-coffee-950">
        <AuthSessionProvider>
          <CartSync />
          <StoreNavbar />
          <main className="flex-1">{children}</main>
          <StoreFooter />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
