import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getRequestPathname, getSessionUser } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    const currentPath = await getRequestPathname();
    if (currentPath) {
      redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
    }
    return <>{children}</>;
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            403 • Access Denied
          </span>
          <h1 className="text-2xl font-bold">Admin Access Required</h1>
          <p className="text-sm text-slate-400">
            Your account ({user.email}) does not have administrator privileges.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white"
            >
              Return to Storefront
            </Link>
            <Link
              href="/orders"
              className="px-4 py-2 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#FFF9F2] flex flex-col md:flex-row">
      <AdminSidebar userName={user.name} userEmail={user.email} />

      <div className="flex-1 min-w-0 flex flex-col md:h-full md:overflow-y-auto">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-orange-200/80 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold uppercase tracking-wider text-orange-700">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              Admin Workspace
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/admin/products/new"
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-2xs transition"
            >
              + New Product
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
